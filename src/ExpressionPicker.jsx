import { useEffect, useMemo, useState } from 'react'
import { Clock3, Gem, Plus, Smile, Sticker, X } from 'lucide-react'
import { supabase } from './supabase'
import { readRecentEmojis } from './messageReactions.js'
import SearchBar from './SearchBar.jsx'
import './expression-picker.css'

const TABS = [
  { id: 'gif', label: 'GIFs' },
  { id: 'sticker', label: 'Figurinha' },
  { id: 'emoji', label: 'Emoji' },
]

const GIF_ITEMS = [
  { id: 'gif-hello', name: 'hello', tone: 'purple' },
  { id: 'gif-lol', name: 'lol', tone: 'blue' },
  { id: 'gif-love', name: 'love', tone: 'pink' },
  { id: 'gif-birthday', name: 'happy birthday', tone: 'orange' },
  { id: 'gif-thanks', name: 'thank you', tone: 'green' },
  { id: 'gif-excited', name: 'excited', tone: 'violet' },
]

export default function ExpressionPicker({ servers = [], initialTab = 'emoji', position, onPick, onClose }) {
  const [tab, setTab] = useState(initialTab)
  const [query, setQuery] = useState('')
  const [emojis, setEmojis] = useState([])
  const [stickers, setStickers] = useState([])
  const [emojiUrls, setEmojiUrls] = useState({})
  const [stickerUrls, setStickerUrls] = useState({})
  const [group, setGroup] = useState('recent')
  const [preview, setPreview] = useState(null)

  const recent = useMemo(() => readRecentEmojis(), [])
  useEffect(() => { setGroup('') }, [tab])

  useEffect(() => {
    if (!supabase) return undefined
    let active = true
    void (async () => {
      const [emojiResult, stickerResult] = await Promise.all([
        supabase.from('server_emojis').select('id,server_id,name,storage_path').order('created_at', { ascending: false }),
        supabase.from('server_stickers').select('id,server_id,name,storage_path').order('created_at', { ascending: false }),
      ])
      if (!active) return
      const emojiRows = (emojiResult.data || []).filter((row) => row?.id && row?.server_id && row?.storage_path)
      const stickerRows = (stickerResult.data || []).filter((row) => row?.id && row?.server_id && row?.storage_path)
      setEmojis(emojiRows)
      setStickers(stickerRows)
      const eu = {}, su = {}
      await Promise.all([
        ...emojiRows.map(async (row) => {
          const { data } = await supabase.storage.from('server-emojis').createSignedUrl(row.storage_path, 3600)
          if (data?.signedUrl) eu[row.id] = data.signedUrl
        }),
        ...stickerRows.map(async (row) => {
          const { data } = await supabase.storage.from('server-stickers').createSignedUrl(row.storage_path, 3600)
          if (data?.signedUrl) su[row.id] = data.signedUrl
        }),
      ])
      if (active) { setEmojiUrls(eu); setStickerUrls(su) }
    })()
    return () => { active = false }
  }, [])

  const isSticker = tab === 'sticker'
  const isGif = tab === 'gif'
  const rows = isGif ? [] : isSticker ? stickers : emojis
  const urls = isSticker ? stickerUrls : emojiUrls
  const serversWithItems = useMemo(() => {
    if (isGif) return []
    const ids = new Set(rows.filter(Boolean).map((row) => row.server_id))
    return servers.filter((server) => server?.id && ids.has(server.id))
  }, [isGif, rows, servers])
  useEffect(() => {
    if (!group && serversWithItems[0]) setGroup(serversWithItems[0].id)
    else if (!group && tab === 'emoji' && recent.length) setGroup('recent')
  }, [group, recent.length, serversWithItems, tab])
  const visible = useMemo(() => {
    const term = query.trim().toLocaleLowerCase('pt-BR')
    if (isGif) return GIF_ITEMS.filter((item) => !term || item.name.includes(term))
    if (!group) return []
    if (!isSticker && group === 'recent') return recent.filter((emoji) => !term || emoji.toLocaleLowerCase('pt-BR').includes(term)).map((emoji) => ({ id: `recent-${emoji}`, name: emoji, emoji }))
    return rows.filter((row) => row?.server_id === group && row?.name && (!term || row.name.toLocaleLowerCase('pt-BR').includes(term))).map((row) => ({ ...row, expressionType: isSticker ? 'sticker' : 'emoji' }))
  }, [group, isGif, isSticker, query, recent, rows])

  function choose(item) {
    if (!item) return
    onPick?.({ ...item, url: urls[item.id] || null })
    setPreview(null)
  }

  return <div className="xp-pop" style={{ left: position?.left, bottom: position?.bottom }} role="dialog" aria-label="Emojis e figurinhas" onClick={(event) => event.stopPropagation()}>
    <div className="xp-tabs">{TABS.map((item) => <button type="button" key={item.id} className={tab === item.id ? 'active' : ''} aria-pressed={tab === item.id} onClick={() => { setTab(item.id); setQuery(''); setPreview(null) }}>{item.label}</button>)}</div>
    <div className="xp-body">
      <div className="xp-side">
        {!isSticker && !isGif && recent.length > 0 && <button type="button" className={`xp-recent ${group === 'recent' ? 'active' : ''}`} title="Utilizados com frequência" aria-label="Utilizados com frequência" onClick={() => setGroup('recent')}><Clock3 size={16} /></button>}
        {serversWithItems.map((server) => <button type="button" key={server.id} title={server.name} aria-label={server.name} className={group === server.id ? 'active' : ''} onClick={() => setGroup(server.id)}><span className="xp-server-icon" style={{ background: server.icon_color || '#5865f2' }}>{server.icon_url ? <img src={server.icon_url} alt="" /> : (server.name || '?')[0].toUpperCase()}</span></button>)}
        {!serversWithItems.length && (!isSticker || !recent.length) && <p className="xp-empty-side">{isGif ? 'GIFs indisponíveis.' : `Nenhum servidor com ${isSticker ? 'figurinhas' : 'emojis'}.`}</p>}
      </div>
      <div className="xp-main">
        <div className="xp-search"><SearchBar icon={false} value={query} onValueChange={setQuery} placeholder={isGif ? 'Buscar Klipy' : isSticker ? 'Encontre a figurinha perfeita' : 'Encontre o emoji perfeito'} aria-label="Pesquisar emoji ou figurinha" />{tab === 'emoji' && <button type="button" className="xp-add-emoji"><Plus size={15} />Adicionar emoji</button>}</div>
        {tab === 'emoji' && <div className="xp-nitro-notice"><Gem size={14} /> <span>Cuidado! Suas vantagens do Nitro, incluindo emojis animados e globais, vão expirar em breve.</span><button type="button" aria-label="Fechar aviso" onClick={(event) => event.currentTarget.parentElement?.remove()}><X size={13} /></button></div>}
        <div className="xp-grid-wrap">
          <div className="xp-section-title">{isGif ? 'GIFs em alta' : group === 'recent' ? 'Utilizados com frequência' : servers.find((server) => server.id === group)?.name || (isSticker ? 'Figurinhas' : 'Emojis')}</div>
          <div className={`xp-items-grid ${isSticker ? 'is-sticker' : isGif ? 'is-gif' : 'is-emoji'}`}>{visible.map((item) => <button type="button" key={item.id} className="xp-item" title={`:${item.name}:`} aria-label={`:${item.name}:`} onMouseEnter={() => setPreview(item)} onFocus={() => setPreview(item)} onClick={() => choose(item)}>
            {item.emoji ? <span className="xp-unicode">{item.emoji}</span> : urls[item.id] ? <img src={urls[item.id]} alt={item.name} /> : isGif ? <span className={`xp-gif-card ${item.tone || 'purple'}`}><strong>{item.name}</strong><small>GIF</small></span> : <span className="xp-placeholder">?</span>}
          </button>)}</div>
          {!visible.length && <p className="xp-empty">{query ? 'Nenhum resultado.' : isSticker ? 'Nenhuma figurinha neste servidor.' : 'Nenhum emoji neste servidor.'}</p>}
        </div>
        <div className="xp-footer">
          {preview?.emoji ? null : preview ? <>{urls[preview.id] ? <img src={urls[preview.id]} alt="" /> : null}<span>:{preview.name}:</span></> : <span>Escolha um {isGif ? 'GIF' : isSticker ? 'sticker' : 'emoji'}</span>}
          {(isSticker || tab === 'emoji') && <span className="xp-footer-hint">{isSticker ? <Sticker size={14} /> : <Smile size={14} />}</span>}
        </div>
      </div>
    </div>
    <button type="button" className="xp-close" aria-label="Fechar" onClick={onClose}><X size={16} /></button>
  </div>
}
