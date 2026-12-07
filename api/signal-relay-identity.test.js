import { createVerify, generateKeyPairSync } from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import { createRelayAssertion } from './signal-relay-identity.js'

function decode(value) {
  return JSON.parse(Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - value.length % 4) % 4), 'base64').toString('utf8'))
}

test('cria uma asserção ES256 com contrato do Relay', () => {
  const { privateKey, publicKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  const token = createRelayAssertion({
    privateJwk: privateKey.export({ format: 'jwk' }),
    keyId: 'test-key',
    issuer: 'https://polcord.test',
    audience: 'polcord-sandbox',
    subject: 'member-123',
    purpose: 'register',
    publishableKey: 'public-key',
    environment: 'sandbox',
    nowSeconds: () => 1_700_000_000,
  })
  const [headerText, payloadText, signatureText] = token.split('.')
  const signature = Buffer.from(signatureText.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - signatureText.length % 4) % 4), 'base64')
  const verified = createVerify('SHA256').update(`${headerText}.${payloadText}`).end().verify({ key: publicKey, dsaEncoding: 'ieee-p1363' }, signature)
  assert.equal(verified, true)
  assert.deepEqual(decode(headerText), { alg: 'ES256', typ: 'JWT', kid: 'test-key' })
  assert.deepEqual({ ...decode(payloadText), jti: 'ignored' }, {
    iss: 'https://polcord.test', aud: 'polcord-sandbox', sub: 'member-123', iat: 1_700_000_000,
    nbf: 1_700_000_000, exp: 1_700_000_300, jti: 'ignored', token_use: 'identity', purpose: 'register', assurance: 'normal',
  })
})

test('não aceita garantia elevada sem evidência de autenticação', () => {
  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' })
  assert.throws(() => createRelayAssertion({
    privateJwk: privateKey.export({ format: 'jwk' }), keyId: 'test-key', issuer: 'https://polcord.test', audience: 'a', subject: 'b',
    purpose: 'register', assurance: 'recent', publishableKey: 'public-key', environment: 'sandbox',
  }), /solicitação de identidade/i)
})

