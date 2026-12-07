import { createPrivateKey, createSign, randomUUID } from 'node:crypto'

const allowedPurposes = new Set(['register', 'refresh', 'recover'])
const allowedEnvironments = new Set(['sandbox', 'production'])

function parseBody(body) {
  if (!body) return {}
  if (typeof body === 'string') {
    try { return JSON.parse(body) || {} } catch { return {} }
  }
  return body
}

function base64url(value) {
  return Buffer.from(value).toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function jsonBase64url(value) {
  return base64url(JSON.stringify(value))
}

function relaySettings(env = process.env) {
  let privateJwk
  try { privateJwk = JSON.parse(env.OPEN_E2EE_SIGNAL_RELAY_PRIVATE_JWK || '') } catch { privateJwk = null }
  return {
    privateJwk,
    keyId: String(env.OPEN_E2EE_SIGNAL_RELAY_KEY_ID || ''),
    issuer: String(env.OPEN_E2EE_SIGNAL_RELAY_ISSUER || ''),
    audience: String(env.OPEN_E2EE_SIGNAL_RELAY_AUDIENCE || ''),
    publishableKey: String(env.OPEN_E2EE_SIGNAL_RELAY_PUBLISHABLE_KEY || ''),
    environment: String(env.OPEN_E2EE_SIGNAL_RELAY_ENVIRONMENT || 'production'),
  }
}

export function createRelayAssertion({ privateJwk, keyId, issuer, audience, subject, purpose, assurance = 'normal', publishableKey, environment = 'production', nowSeconds = () => Math.floor(Date.now() / 1000) }) {
  if (!privateJwk || !keyId || !issuer || !audience || !subject || !publishableKey) throw new Error('A configuração do relay E2EE está incompleta.')
  if (!allowedPurposes.has(purpose) || !allowedEnvironments.has(environment) || assurance !== 'normal') throw new Error('A solicitação de identidade E2EE é inválida.')
  const now = nowSeconds()
  const header = { alg: 'ES256', typ: 'JWT', kid: keyId }
  const payload = {
    iss: issuer,
    aud: audience,
    sub: subject,
    iat: now,
    nbf: now,
    exp: now + 300,
    jti: randomUUID(),
    token_use: 'identity',
    purpose,
    assurance,
  }
  const encodedHeader = jsonBase64url(header)
  const encodedPayload = jsonBase64url(payload)
  const signingInput = `${encodedHeader}.${encodedPayload}`
  const key = createPrivateKey({ key: privateJwk, format: 'jwk' })
  const signature = createSign('SHA256').update(signingInput).end().sign({ key, dsaEncoding: 'ieee-p1363' })
  if (signature.length !== 64) throw new Error('A assinatura E2EE gerada é inválida.')
  return `${signingInput}.${base64url(signature)}`
}

function bearerToken(request) {
  const value = request.headers?.authorization || request.headers?.Authorization || ''
  const match = /^Bearer\s+(.+)$/i.exec(value)
  return match?.[1] || ''
}

async function verifiedUser(settings, token) {
  const response = await fetch(`${settings.url}/auth/v1/user`, {
    headers: { apikey: settings.anonKey, Authorization: `Bearer ${token}` },
  })
  if (!response.ok) return null
  return response.json().catch(() => null)
}

export default async function handler(request, response) {
  if (request.method !== 'POST') return response.status(405).json({ error: 'Método não permitido.' })
  response.setHeader('Cache-Control', 'no-store')

  const settings = relaySettings()
  const body = parseBody(request.body)
  const token = bearerToken(request)
  const url = String(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '')
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || ''
  settings.url = url
  settings.anonKey = anonKey
  if (!settings.privateJwk || !settings.keyId || !settings.issuer || !settings.audience || !settings.publishableKey || !url || !anonKey) {
    return response.status(503).json({ error: 'A identidade do relay E2EE ainda não está configurada no servidor.' })
  }
  if (!token) return response.status(401).json({ error: 'Autenticação necessária.' })
  if (body.environment !== settings.environment || body.publishableKey !== settings.publishableKey || !allowedPurposes.has(body.purpose)) {
    return response.status(400).json({ error: 'Solicitação de identidade E2EE inválida.' })
  }
  if (body.assurance && body.assurance !== 'normal') return response.status(403).json({ error: 'Esta sessão não possui garantia de autenticação elevada.' })

  try {
    const user = await verifiedUser(settings, token)
    if (!user?.id || user.is_banned === true || user.user_metadata?.is_unavailable === true) {
      return response.status(403).json({ error: 'Conta sem acesso ao relay E2EE.' })
    }
    const assertion = createRelayAssertion({
      privateJwk: settings.privateJwk,
      keyId: settings.keyId,
      issuer: settings.issuer,
      audience: settings.audience,
      subject: user.id,
      purpose: body.purpose,
      assurance: 'normal',
      publishableKey: settings.publishableKey,
      environment: settings.environment,
    })
    return response.status(200).json({ assertion })
  } catch {
    return response.status(502).json({ error: 'Não foi possível autorizar o relay E2EE agora.' })
  }
}

