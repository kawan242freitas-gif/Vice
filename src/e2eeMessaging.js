import { createHostedSignalProtocolClient } from '@open-e2ee/signal-protocol-sdk/client'
import { indexedDbStore } from '@open-e2ee/signal-protocol-sdk/local/store/web'
import { openDB } from 'idb'

const RELAY_URL = String(import.meta.env.VITE_OPEN_E2EE_SIGNAL_RELAY_URL || '').trim()
const TRANSCRIPT_DB = 'polcord-e2ee-transcripts'
const TRANSCRIPT_STORE = 'messages'
const PROTOCOL_VERSION = 1

let transcriptDbPromise
let activeClient = null
const globalListeners = new Set()

export const e2eeConfigured = Boolean(RELAY_URL)

function randomId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function openTranscriptDb() {
  if (!globalThis.indexedDB) throw new Error('O armazenamento local seguro não está disponível neste navegador.')
  transcriptDbPromise ||= openDB(TRANSCRIPT_DB, 1, {
    upgrade(database) {
      const store = database.createObjectStore(TRANSCRIPT_STORE, { keyPath: 'id' })
      store.createIndex('owner-channel-created', ['ownerId', 'channelId', 'createdAt'])
    },
  })
  return transcriptDbPromise
}

function normalizeLocalMessage(ownerId, message) {
  if (!message?.id || !message.channel_id || typeof message.content !== 'string') throw new Error('Mensagem cifrada inválida.')
  return {
    id: String(message.id),
    ownerId,
    channelId: String(message.channel_id),
    channel_id: String(message.channel_id),
    author_id: String(message.author_id || ''),
    content: message.content.slice(0, 4000),
    kind: message.kind || 'text',
    created_at: message.created_at || new Date().toISOString(),
    createdAt: new Date(message.created_at || Date.now()).getTime(),
    edited_at: message.edited_at || null,
    profiles: message.profiles || {},
    reactions: [],
  }
}

export async function saveEncryptedMessage(ownerId, message) {
  const row = normalizeLocalMessage(ownerId, message)
  const database = await openTranscriptDb()
  await database.put(TRANSCRIPT_STORE, row)
  return row
}

export async function updateEncryptedMessage(ownerId, messageId, changes) {
  const database = await openTranscriptDb()
  const existing = await database.get(TRANSCRIPT_STORE, messageId)
  if (!existing || existing.ownerId !== ownerId) return null
  const next = normalizeLocalMessage(ownerId, { ...existing, ...changes, id: messageId, channel_id: existing.channel_id })
  await database.put(TRANSCRIPT_STORE, next)
  return next
}

export async function deleteEncryptedMessage(ownerId, messageId) {
  const database = await openTranscriptDb()
  const existing = await database.get(TRANSCRIPT_STORE, messageId)
  if (existing?.ownerId === ownerId) await database.delete(TRANSCRIPT_STORE, messageId)
}

export async function listEncryptedMessages(ownerId, channelId) {
  const database = await openTranscriptDb()
  const rows = await database.getAll(TRANSCRIPT_STORE)
  return rows
    .filter((row) => row.ownerId === ownerId && row.channelId === channelId)
    .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id))
    .slice(-50)
}

export async function saveEncryptedDirectMessage(ownerId, message) {
  const row = {
    id: String(message.id),
    ownerId,
    channelId: String(message.conversation_key),
    conversationKey: String(message.conversation_key),
    kind: 'direct',
    sender_id: String(message.sender_id),
    recipient_id: String(message.recipient_id),
    content: String(message.content || '').slice(0, 4000),
    story_reply: message.story_reply || null,
    created_at: message.created_at || new Date().toISOString(),
    createdAt: new Date(message.created_at || Date.now()).getTime(),
    read_at: message.read_at || null,
  }
  const database = await openTranscriptDb()
  await database.put(TRANSCRIPT_STORE, row)
  return row
}

export async function listEncryptedDirectMessages(ownerId, conversationKey) {
  const database = await openTranscriptDb()
  const rows = await database.getAll(TRANSCRIPT_STORE)
  return rows
    .filter((row) => row.ownerId === ownerId && row.kind === 'direct' && (!conversationKey || row.conversationKey === conversationKey))
    .sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id))
}

async function getIdentityAssertion(current, request) {
  if (request.migration) throw new Error('Migração de identidade não está disponível neste cliente.')
  const response = await fetch('/api/signal-relay-identity', {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${current.accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      purpose: request.purpose,
      assurance: request.assurance,
      environment: request.environment,
      publishableKey: request.publishableKey,
    }),
  })
  const answer = await response.json().catch(() => ({}))
  if (!response.ok || typeof answer.assertion !== 'string') {
    throw new Error(answer.error || 'A sessão da conta não pode autorizar a criptografia.')
  }
  return answer.assertion
}

function decodeApplicationMessage(envelope) {
  if (!envelope || typeof envelope.content !== 'string') return null
  let payload
  try { payload = JSON.parse(envelope.content) } catch { return null }
  if (payload?.version !== PROTOCOL_VERSION || (typeof payload.channelId !== 'string' && typeof payload.conversationId !== 'string') || typeof payload.type !== 'string') return null
  return { envelope, payload }
}

async function handleDecryptedMessage(current, envelope) {
  const decoded = decodeApplicationMessage(envelope)
  if (!decoded) return
  const { payload } = decoded
  if (payload.type === 'channel-message') {
    const createdAt = Number.isFinite(payload.createdAt) ? payload.createdAt : envelope.timestamp || Date.now()
    const row = await saveEncryptedMessage(current.userId, {
      id: String(payload.messageId || envelope.messageId || randomId()),
      channel_id: payload.channelId,
      author_id: envelope.senderId,
      content: typeof payload.content === 'string' ? payload.content : '',
      kind: payload.kind || 'text',
      created_at: new Date(createdAt).toISOString(),
    })
    emitEvent({ type: 'message', message: row }, current)
    return
  }
  if (payload.type === 'channel-message-update' || payload.type === 'channel-message-delete') {
    emitEvent({ type: payload.type, payload, senderId: envelope.senderId }, current)
    return
  }
  if (payload.type === 'direct-message' && payload.conversationId && payload.recipientId) {
    const row = await saveEncryptedDirectMessage(current.userId, {
      id: String(payload.messageId || envelope.messageId || randomId()),
      conversation_key: payload.conversationId,
      sender_id: envelope.senderId,
      recipient_id: payload.recipientId,
      content: payload.content,
      story_reply: payload.storyReply,
      created_at: new Date(Number.isFinite(payload.createdAt) ? payload.createdAt : envelope.timestamp || Date.now()).toISOString(),
    })
    emitEvent({ type: 'direct-message', message: row }, current)
  }
}

function emitEvent(event, current = activeClient) {
  current?.listeners.forEach((listener) => listener(event))
  globalListeners.forEach((listener) => listener(event))
}

export async function initializeE2EE({ userId, accessToken, onEvent, onError }) {
  if (!e2eeConfigured) throw new Error('O relay E2EE ainda não foi configurado.')
  if (!userId || !accessToken) throw new Error('Faça login novamente para ativar a criptografia.')

  if (activeClient?.userId === userId) {
    activeClient.accessToken = accessToken
    activeClient.listeners.add(onEvent)
    return () => activeClient?.listeners.delete(onEvent)
  }

  try { await activeClient?.client?.stop?.() } catch { /* a troca de conta não deve travar a nova sessão */ }
  const current = { userId, accessToken, client: null, listeners: new Set([onEvent]) }
  activeClient = current
  current.ready = (async () => {
    const storage = await indexedDbStore()
    const client = await createHostedSignalProtocolClient({
      adapters: { storage },
      hosted: { relayUrl: RELAY_URL, getIdentityAssertion: (request) => getIdentityAssertion(current, request) },
    })
    current.client = client
    client.registerHook('onMessageDecrypted', (envelope) => handleDecryptedMessage(current, envelope))
    client.startRelaySubscription()
    return client
  })()

  try {
    await current.ready
  } catch (error) {
    if (activeClient === current) activeClient = null
    onError?.(error)
    throw error
  }
  return () => current.listeners.delete(onEvent)
}

async function sendEncryptedPayload(payload, recipientIds) {
  if (!activeClient) throw new Error('A criptografia ainda não está pronta.')
  const client = await activeClient.ready
  const recipients = [...new Set((recipientIds || []).map(String).filter((id) => id && id !== activeClient.userId))]
  const encoded = JSON.stringify({ version: PROTOCOL_VERSION, ...payload })
  return Promise.all(recipients.map((recipientId) => client.send(recipientId, encoded, {
    clientMessageId: `${payload.messageId || randomId()}:${recipientId}`,
  })))
}

export function sendEncryptedChannelMessage({ message, recipientIds }) {
  return sendEncryptedPayload({
    type: 'channel-message',
    channelId: message.channel_id,
    messageId: message.id,
    authorId: message.author_id,
    content: message.content,
    kind: message.kind || 'text',
    createdAt: new Date(message.created_at).getTime(),
  }, recipientIds)
}

export function sendEncryptedChannelEvent({ payload, recipientIds }) {
  return sendEncryptedPayload(payload, recipientIds)
}

export function sendEncryptedDirectMessage({ message, recipientId }) {
  return sendEncryptedPayload({
    type: 'direct-message',
    conversationId: message.conversation_key,
    messageId: message.id,
    recipientId,
    content: message.content,
    storyReply: message.story_reply || null,
    createdAt: new Date(message.created_at).getTime(),
  }, [recipientId])
}

export function subscribeE2EE(listener) {
  globalListeners.add(listener)
  return () => globalListeners.delete(listener)
}

