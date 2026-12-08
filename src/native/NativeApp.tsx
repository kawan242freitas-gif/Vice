import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { autoUpdate, flip, offset, shift, useFloating } from '@floating-ui/react'
import { useDialog } from 'react-aria'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { check } from '@tauri-apps/plugin-updater'
import { relaunch } from '@tauri-apps/plugin-process'
import type { LucideIcon } from 'lucide-react'
import SettingsPanel from '../SettingsPanel.jsx'
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Compass,
  CreditCard,
  FilePlus2,
  Gift,
  Gamepad2,
  Gem,
  Heart,
  Headphones,
  Keyboard,
  Link2,
  LogOut,
  Home,
  Download,
  LoaderCircle,
  MessageCircle,
  Mic,
  MicOff,
  MoreVertical,
  Plus,
  Palette,
  Phone,
  Pin,
  Play,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Star,
  ShieldCheck,
  Upload,
  UserRound,
  UserPlus,
  UsersRound,
  Video,
  Volume2,
  WandSparkles,
  X,
  Zap,
} from 'lucide-react'
import './native.css'

type Friend = {
  name: string
  initials: string
  note: string
  tag?: string
  online: boolean
  activity?: string
}

type ActiveCard = {
  name: string
  initials: string
  detail: string
  activity?: string
  avatars?: string[]
}

const friends: Friend[] = [
  { name: '! Mia', initials: 'M', note: 'We Are Bulletproof', tag: 'MCH', online: true },
  { name: '! salem', initials: 'S', note: 'não pisa em rabo de cobra', online: false },
  { name: '! Scarlett', initials: 'SC', note: '“Com as cartas do jogo eu estou jogando paciência”', tag: 'CBN', online: false },
  { name: '! ThRangel', initials: 'T', note: 'Não perturbar', tag: 'PLF', online: false },
  { name: '! TCh', initials: 'TC', note: 'Ela baila sola', online: true },
  { name: '! wiki', initials: 'W', note: 'Não perturbar', tag: 'HOST', online: false },
  { name: '! PH Trem', initials: 'PH', note: 'Grand Theft Auto VI', online: false, activity: '🎮' },
  { name: '! Delacruz.', initials: 'D', note: 'Papo de boas', tag: 'P1', online: true },
  { name: '! Mxrcos', initials: 'MX', note: 'Não perturbar', tag: 'HOST', online: false },
  { name: 'Bia', initials: 'B', note: 'Minecraft', online: true, activity: '⛏️' },
]

const directMessages = ['Jack', 'lovely', 'Brava Loja', 'babyano', 'JPOA', 'Discord', 'abreu', 'Barbie']
const directPresence: Record<string, boolean> = { Jack: true, lovely: false, 'Brava Loja': false, babyano: true, JPOA: false, Discord: false, abreu: true, Barbie: false }
const directContactOnline = (name: string) => directPresence[name] ?? false

const activeCards: ActiveCard[] = [
  { name: 'Jack_BH e 1 outro', initials: 'JB', detail: 'Em um canal de voz' },
  { name: 'PAQUlSTÃO PRRL', initials: 'PP', detail: '🔊 Radinho Líderes - 1', avatars: ['RL', 'J', 'P'] },
  { name: 'Magella91 e HATAKE', initials: 'MH', detail: 'Em um canal de voz' },
  { name: 'Caps', initials: 'C', detail: '💬 Geral', avatars: ['C', 'H'] },
  { name: 'Bibo Samme', initials: 'BS', detail: 'Minecraft - 10m', activity: 'Just played Minecraft' },
  { name: 'Maverick', initials: 'MV', detail: 'GTA V with Medal - 5m', activity: 'Clipping GTA V' },
]

const serverButtons = [
  { label: 'Início', icon: Home, active: true },
  { label: 'Mensagens', icon: MessageCircle },
  { label: 'Grupos', icon: UsersRound },
]

const menuButtons: { label: string; icon: LucideIcon; badge?: string }[] = [
  { label: 'Amigos', icon: UsersRound },
  { label: 'Página do Nitro', icon: Gem },
  { label: 'Loja', icon: ShoppingBag, badge: 'DIA 6' },
  { label: 'Missões', icon: Zap },
]

function Avatar({ initials, online = false, size = 'medium' }: { initials: string; online?: boolean; size?: 'small' | 'medium' | 'large' }) {
  return (
    <span className={`native-avatar native-avatar--${size}`} aria-hidden="true">
      <span>{initials}</span>
      {online && <i className="native-status native-status--online" />}
      {!online && <i className="native-status native-status--offline" />}
    </span>
  )
}

function IconButton({ label, icon: Icon, active = false, onClick }: { label: string; icon: LucideIcon; active?: boolean; onClick?: () => void }) {
  return (
    <button className={`native-icon-button${active ? ' is-active' : ''}`} aria-label={label} title={label} onClick={onClick}>
      <Icon size={19} strokeWidth={1.8} />
    </button>
  )
}

type NitroArtworkKind = 'gold' | 'orb' | 'profile' | 'voice' | 'weapon' | 'stream' | 'colors' | 'emoji' | 'upload'

function NitroArtwork({ kind }: { kind: NitroArtworkKind }) {
  const icons: Record<NitroArtworkKind, LucideIcon> = {
    gold: Star,
    orb: Sparkles,
    profile: WandSparkles,
    voice: MessageCircle,
    weapon: Zap,
    stream: Play,
    colors: Palette,
    emoji: Sparkles,
    upload: Upload,
  }
  const ArtworkIcon = icons[kind]
  return (
    <div className={`native-nitro-art native-nitro-art--${kind}`} aria-hidden="true">
      <span className="native-nitro-art-glow" />
      <ArtworkIcon size={kind === 'weapon' ? 54 : 50} strokeWidth={1.4} />
      {kind === 'orb' && <span className="native-nitro-orb native-nitro-orb--one"><Sparkles size={22} /></span>}
      {kind === 'orb' && <span className="native-nitro-orb native-nitro-orb--two"><Sparkles size={17} /></span>}
      {kind === 'profile' && <span className="native-nitro-profile-card" />}
      {kind === 'colors' && <span className="native-nitro-color-swatch" />}
      {kind === 'emoji' && <span className="native-nitro-emoji-face">:)</span>}
    </div>
  )
}

function NitroCard({ badge, title, description, kind, featured = false }: { badge?: string; title: string; description: string; kind: NitroArtworkKind; featured?: boolean }) {
  return (
    <article className={`native-nitro-card${featured ? ' native-nitro-card--featured' : ''}`}>
      <div className="native-nitro-card-art">
        {badge && <span className="native-nitro-badge">{badge}</span>}
        <NitroArtwork kind={kind} />
      </div>
      <div className="native-nitro-card-copy">
        <strong>{title}</strong>
        <span>{description}</span>
        {featured && <button className="native-nitro-reward-button">Desbloquear recompensa <ArrowRight size={15} /></button>}
      </div>
    </article>
  )
}

function NitroView() {
  const [category, setCategory] = useState('Melhor do Nitro')
  const categories = ['Melhor do Nitro', 'Aparência e estilo', 'Melhorias do Discord', 'Extras VIP']

  return (
    <section className="native-nitro-page" aria-label="Página do Nitro">
      <div className="native-nitro-toolbar">
        <div className="native-nitro-wordmark"><BadgeCheck size={20} fill="currentColor" /><strong>NITRO</strong></div>
        <div className="native-nitro-toolbar-actions"><button aria-label="Adicionar aos favoritos"><Heart size={17} /></button><button className="native-nitro-gift-button"><Gift size={16} />Presentear Nitro</button></div>
      </div>

      <section className="native-nitro-hero">
        <div className="native-nitro-hero-copy">
          <span className="native-nitro-eyebrow">BOM DIA,</span>
          <strong>SUBLIME</strong>
          <p>EXPLORE O QUE HÁ DE NOVO</p>
        </div>
        <div className="native-nitro-hero-art"><img src="/nitro/hero-mascot.png" alt="Mascote espacial do Nitro" /></div>
      </section>

      <h2 className="native-nitro-section-title">EXPLORE O QUE HÁ DE NOVO</h2>
      <div className="native-nitro-card-grid native-nitro-card-grid--new">
        <NitroCard badge="RECOMPENSAS" title="Nitro Ouro" description="Assinante desde 05/09/26 · 6 meses" kind="gold" featured />
        <NitroCard badge="TERMINA EM 21 DE DEZ." title="Uma última entrega de Orbs" description="As distribuições mensais de Orbs terminam em 21 de dezembro." kind="orb" />
        <NitroCard badge="NOVO" title="Dê ao Discord um novo visual no estilo Vice City" description="Experimente um tema personalizado e deixe cada canal com a sua cara." kind="profile" />
      </div>

      <div className="native-nitro-card-grid native-nitro-card-grid--features">
        <NitroCard title="Envios de 1GB" description="Seu limite de envios acaba de subir para 1GB." kind="upload" />
        <NitroCard title="Ganhe mais Orbs com Nitro" description="Agora suas vitórias nas missões se tornam mega vitórias com recompensas extras." kind="orb" />
        <NitroCard title="Estilos de nome exibido" description="Misture e combine estilos para criar um nome exibido único." kind="profile" />
      </div>

      <h2 className="native-nitro-section-title">RECOMPENSAS DO NITRO</h2>
      <div className="native-nitro-card-grid native-nitro-card-grid--rewards">
        <NitroCard badge="NOVO" title="Transforme sua voz em qualquer chamada" description="Deixe a noite de jogos mais imersiva e divertida com filtros de voz." kind="voice" featured />
        <NitroCard title="Carregue Nitro junto com o seu equipamento" description="Destaque-se desde a sua primeira partida." kind="weapon" />
      </div>

      <div className="native-nitro-favorites-heading"><div><h2>OLHA SÓ ESTES FAVORITOS DO NITRO</h2><div className="native-nitro-tabs">{categories.map((item) => <button key={item} className={category === item ? 'is-active' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div></div><div className="native-nitro-carousel-actions"><button aria-label="Anterior"><ChevronLeft size={18} /></button><button aria-label="Próximo"><ChevronRight size={18} /></button></div></div>
      <div className="native-nitro-card-grid native-nitro-card-grid--favorites">
        <NitroCard title="2 impulsos de servidor + 30% de desconto" description="Apoie os servidores que você ama com benefícios extras." kind="gold" />
        <NitroCard title="Personalize seu perfil" description="Explore todas as formas de personalizar sua presença." kind="profile" />
        <NitroCard title="Transmissões em HD" description="Compartilhe cada momento decisivo em alta definição." kind="stream" />
        <NitroCard title="Temas coloridos" description="Crie o seu tema perfeito ou escolha uma combinação pronta." kind="colors" />
        <NitroCard title="Emojis personalizados em qualquer lugar" description="Empolgue, zoe e mande memes com estilo." kind="emoji" />
      </div>

      <section className="native-nitro-gift-panel"><div><h2>Presentear Nitro</h2><p>Dando o Nitro de presente a alguém, a pessoa terá acesso à personalização de perfil, emojis e funcionalidades superpoderosas de chat.</p><button className="native-nitro-gift-button"><Gift size={16} />Presentear Nitro</button></div><div className="native-nitro-gift-art"><div className="native-nitro-gift-box"><span /><span /><span /></div><Sparkles size={38} /></div></section>
    </section>
  )
}

function AddFriendView() {
  const [username, setUsername] = useState('')
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const canSend = username.trim().length > 0

  return (
    <section className="native-add-friend-page" aria-label="Adicionar amigo">
      <div className="native-add-friend-content">
        <div className="native-add-friend-intro">
          <div>
            <h1>Adicionar amigo</h1>
            <p>Você pode adicionar amigos com o nome de usuário Discord deles.</p>
          </div>
          <img src="/nitro/hero-mascot.png" alt="Mascote do POLCORD" />
        </div>

        <form className="native-add-friend-form" onSubmit={(event) => { event.preventDefault(); if (canSend) setSent(true) }}>
          <div className="native-add-friend-user-row">
            <input value={username} onChange={(event) => { setUsername(event.target.value); setSent(false) }} placeholder="Insira um nome de usuário" aria-label="Nome de usuário" />
            <button type="submit" disabled={!canSend}>Enviar pedido de amizade</button>
          </div>
          <div className="native-add-friend-message-row">
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={120} placeholder="Personalize sua solicitação (opcional)" aria-label="Mensagem opcional" />
            <span>{message.length}</span>
          </div>
        </form>
        <p className="native-add-friend-helper">O que você escrever aqui também aparecerá nas suas mensagens diretas se vocês se tornarem amigos.</p>
        {sent && <div className="native-add-friend-success">Pedido de amizade preparado para <strong>{username.trim()}</strong>.</div>}

        <section className="native-add-friend-discover">
          <h2>Outros lugares para fazer amigos</h2>
          <p>Ninguém vem à cabeça? Confira nossa lista de servidores públicos que tem todas as tribos, de jogos a culinária, música, anime e muito mais.</p>
          <button type="button" className="native-public-servers-button"><span><Compass size={20} /></span><strong>Explorar Servidores Públicos</strong><ChevronRight size={21} /></button>
        </section>
      </div>
    </section>
  )
}

type DirectMessage = { author: string; text: string; time: string; own?: boolean }

const NativeEmojiPicker = lazy(() => import('emoji-picker-react'))

function NativeEmojiMenu({ anchorRef, onPick, onClose }: { anchorRef: { current: HTMLButtonElement | null }; onPick: (emoji: string) => void; onClose: () => void }) {
  const dialogRef = useRef<HTMLDivElement | null>(null)
  const { refs, floatingStyles } = useFloating({
    placement: 'top-end',
    strategy: 'fixed',
    middleware: [offset(12), flip({ padding: 16 }), shift({ padding: 16 })],
    whileElementsMounted: autoUpdate,
  })
  const { dialogProps } = useDialog({ 'aria-label': 'Seletor de emojis' }, dialogRef)

  useEffect(() => {
    refs.setReference(anchorRef.current)
  }, [anchorRef, refs])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (!dialogRef.current?.contains(target) && !anchorRef.current?.contains(target)) onClose()
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('pointerdown', handlePointerDown, true)
    dialogRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('pointerdown', handlePointerDown, true)
    }
  }, [anchorRef, onClose])

  const content = (
    <div
      ref={(node) => {
        dialogRef.current = node
        refs.setFloating(node)
      }}
      {...dialogProps}
      className="native-emoji-menu"
      style={floatingStyles}
      tabIndex={-1}
    >
      <header className="native-emoji-menu-head">
        <div>
          <span className="native-emoji-menu-kicker">EXPRESSÕES</span>
          <strong>Escolha um emoji</strong>
        </div>
        <button type="button" aria-label="Fechar seletor de emojis" onClick={onClose}><X size={16} /></button>
      </header>
      <div className="native-emoji-menu-body">
        <Suspense fallback={<div className="native-emoji-menu-loading">Carregando emojis...</div>}>
          <NativeEmojiPicker
            theme="dark"
            lazyLoadEmojis
            searchPlaceholder="Pesquisar emoji"
            previewConfig={{ showPreview: false }}
            onEmojiClick={(item) => onPick(item.emoji)}
          />
        </Suspense>
      </div>
      <footer className="native-emoji-menu-foot"><span>Selecione para inserir na conversa</span><kbd>ESC</kbd></footer>
    </div>
  )

  return createPortal(content, document.body)
}

function DirectMessageView({ contact, onMessageSent }: { contact: string; onMessageSent?: () => void }) {
  const initials = contact.slice(0, 2).toUpperCase()
  const contactOnline = directContactOnline(contact)
  const [draft, setDraft] = useState('')
  const [expressionPickerOpen, setExpressionPickerOpen] = useState(false)
  const expressionTriggerRef = useRef<HTMLButtonElement>(null)
  const [messages, setMessages] = useState<DirectMessage[]>([
    { author: contact, text: 'Oi! Tudo bem por aí?', time: 'Ontem às 20:41' },
    { author: 'Sublime', text: 'Tudo certo! O que você está fazendo?', time: 'Ontem às 20:42', own: true },
    { author: contact, text: 'Preciso de você pra terminar a parte da agenda.', time: 'Ontem às 20:43' },
    { author: 'Sublime', text: 'Pode deixar, vou olhar isso agora.', time: 'Ontem às 20:45', own: true },
  ])

  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setMessages((current) => [...current, { author: 'Sublime', text, time: 'Agora', own: true }])
    setDraft('')
    onMessageSent?.()
  }

  return (
    <section className="native-direct-page" aria-label={`Conversa direta com ${contact}`}>
      <header className="native-direct-header">
        <div className="native-direct-contact"><Avatar initials={initials} online={contactOnline} size="small" /><div><strong>{contact.toUpperCase()}</strong><span>{contact.toLowerCase()}zin1065</span></div></div>
        <div className="native-direct-actions">
          <button aria-label="Iniciar chamada"><Phone size={18} /></button>
          <button aria-label="Iniciar vídeo"><Video size={18} /></button>
          <button aria-label="Fixar conversa"><Pin size={18} /></button>
          <button aria-label="Adicionar amigo"><UserPlus size={18} /></button>
          <button aria-label="Adicionar grupo"><UsersRound size={18} /></button>
          <label className="native-direct-search"><input placeholder={`Buscar ${contact.toLowerCase()}zin1065`} aria-label="Buscar na conversa" /><Search size={17} /></label>
        </div>
      </header>

      <div className="native-direct-messages">
        <div className="native-direct-welcome"><Avatar initials={initials} online={contactOnline} size="large" /><h1>{contact}</h1><p>Este é o começo da sua conversa direta.</p></div>
        <div className="native-direct-date"><span>1 de dezembro de 2026</span></div>
        {messages.map((message, index) => (
          <article className={`native-direct-message${message.own ? ' is-own' : ''}`} key={`${message.time}-${index}`}>
            <Avatar initials={message.own ? 'S' : initials} online={message.own ? true : contactOnline} size="medium" />
            <div className="native-direct-message-copy"><div className="native-direct-message-meta"><strong>{message.author}</strong><span>{message.time}</span></div><p>{message.text}</p></div>
          </article>
        ))}
      </div>

      <form className="native-direct-composer" onSubmit={sendMessage}>
        <button type="button" aria-label="Adicionar anexo"><Plus size={20} /></button>
        <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={`Conversar em @${contact}`} aria-label={`Mensagem para ${contact}`} />
        <div className="native-direct-composer-actions"><button ref={expressionTriggerRef} type="button" aria-label="Adicionar emoji" aria-expanded={expressionPickerOpen} onClick={() => setExpressionPickerOpen((open) => !open)}><Smile size={18} /></button></div>
      </form>
      {expressionPickerOpen && <NativeEmojiMenu anchorRef={expressionTriggerRef} onPick={(emoji) => { setDraft((value) => `${value}${emoji}`); setExpressionPickerOpen(false) }} onClose={() => setExpressionPickerOpen(false)} />}
    </section>
  )
}

type ProfileTab = 'Atividade' | 'Amigos mútuos' | 'Servidores mútuos'

const profileActivities = [
  { title: 'Instinto – Ao Vivo', detail: 'Música · 4h atrás', icon: '♪' },
  { title: 'Blood Strike', detail: 'Jogo · 2d atrás', icon: 'B' },
  { title: 'Rob Run', detail: 'Jogo · 4d atrás', icon: 'R' },
  { title: 'Roblox', detail: 'Jogo · Há 4 sem.', icon: 'R' },
]

const profileMutualFriends = [
  { name: '! Mia', initials: 'M', detail: 'MCH', online: true },
  { name: '! salem', initials: 'S', detail: 'Em um servidor em comum', online: false },
  { name: 'Barbie', initials: 'B', detail: 'PRT', online: false },
  { name: '! Mxrcos', initials: 'MX', detail: 'HOST', online: false },
  { name: 'michel', initials: 'M', detail: 'AFTL', online: true },
  { name: 'C5 LittleSpooky', initials: 'C5', detail: '', online: false },
]

const profileMutualServers = [
  { name: 'Projeto X', detail: '#19855 Jotaene Espancaweb', initials: 'X' },
  { name: 'VILLA', detail: 'JUNIN FEMMEDEUS', initials: 'V' },
  { name: 'HOST - SEASON 3', detail: '#369 Junin Espancaweb', initials: 'H' },
  { name: 'Hype Roleplay', detail: '', initials: 'H' },
  { name: 'Rise #2ANOS', detail: '#1857 · Jn Espancaweb', initials: 'R' },
  { name: 'Metrópole', detail: '#38214 Julio Aguiar', initials: 'M' },
  { name: 'Cidade Alta RP', detail: '', initials: 'A' },
  { name: 'Rua 2 | R2RP', detail: '#3820 Juninho Eneas', initials: 'R' },
  { name: 'ECCO', detail: 'Juninho Eneas | 761', initials: 'E' },
  { name: 'Liga das Tropas', detail: '#77349 · Juninzn57', initials: 'LT' },
]

function DirectProfileModal({ contact, onClose, initialTab = 'Atividade' }: { contact: string; onClose: () => void; initialTab?: ProfileTab }) {
  const [tab, setTab] = useState<ProfileTab>(initialTab)
  const initials = contact.slice(0, 2).toUpperCase()
  const contactOnline = directContactOnline(contact)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return createPortal(
    <div className="native-profile-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="native-profile-modal" role="dialog" aria-modal="true" aria-label={`Perfil completo de ${contact}`} onMouseDown={(event) => event.stopPropagation()}>
        <button type="button" className="native-profile-modal-close" onClick={onClose} aria-label="Fechar perfil"><X size={18} /></button>
        <div className="native-profile-modal-grid">
          <aside className="native-profile-identity">
            <div className="native-profile-cover" />
            <div className="native-profile-avatar"><Avatar initials={initials} online={contactOnline} size="large" /></div>
            <div className="native-profile-identity-copy">
              <h2>{contact}</h2>
              <p>@{contact.toLowerCase().replaceAll(' ', '')} · son of the king</p>
              <div className="native-profile-badges"><span><Gamepad2 size={14} /></span><span><Sparkles size={14} /></span><span><MessageCircle size={14} /></span><span><Star size={14} /></span></div>
              <div className="native-profile-actions"><button type="button" className="native-profile-message"><MessageCircle size={15} />Mensagem</button><button type="button" aria-label="Adicionar amigo"><UserPlus size={16} /></button><button type="button" aria-label="Mais opções"><MoreVertical size={17} /></button></div>
              <a className="native-profile-link" href={`https://polcord.app/${contact.toLowerCase().replaceAll(' ', '')}`} target="_blank" rel="noreferrer"><Link2 size={14} />polcord.app/{contact.toLowerCase().replaceAll(' ', '')}</a>
              <dl className="native-profile-meta"><div><dt>Membro desde</dt><dd>16 de nov. de 2018</dd></div><div><dt>Amigos desde</dt><dd>19 de nov. de 2026</dd></div></dl>
              <div className="native-profile-connections"><span>Conexões</span><p><span className="native-profile-connection-icon is-green">S</span>Spotify ↗</p><p><span className="native-profile-connection-icon is-purple">T</span>Twitch ↗</p></div>
              <div className="native-profile-note"><span>Nota (visível apenas para você)</span><em>Clique para adicionar uma nota</em></div>
            </div>
          </aside>
          <main className="native-profile-details">
            <nav className="native-profile-tabs" aria-label="Seções do perfil">
              {(['Atividade', 'Amigos mútuos', 'Servidores mútuos'] as ProfileTab[]).map((item) => <button type="button" key={item} className={tab === item ? 'is-active' : ''} aria-selected={tab === item} onClick={() => setTab(item)}>{item === 'Amigos mútuos' ? '7 amigos mútuos' : item === 'Servidores mútuos' ? '11 servidores mútuos' : item}</button>)}
            </nav>
            <div className="native-profile-tab-content">
              {tab === 'Atividade' && <section><h3>Atividade recente</h3><div className="native-profile-activity-list">{profileActivities.map((activity) => <article className="native-profile-activity-card" key={activity.title}><span className="native-profile-activity-art">{activity.icon}</span><div><strong>{activity.title}</strong><span>{activity.detail}</span></div><MoreVertical size={16} /></article>)}</div></section>}
              {tab === 'Amigos mútuos' && <section><div className="native-profile-mutual-list">{profileMutualFriends.map((friend) => <div className="native-profile-mutual-row" key={friend.name}><Avatar initials={friend.initials} online={friend.online} size="medium" /><div><strong>{friend.name}</strong>{friend.detail && <span>{friend.detail}</span>}</div></div>)}</div></section>}
              {tab === 'Servidores mútuos' && <section><h3>Servidores que vocês têm em comum</h3><div className="native-profile-server-list">{profileMutualServers.map((server) => <div className="native-profile-server-row" key={server.name}><span className="native-profile-server-icon">{server.initials}</span><div><strong>{server.name}</strong>{server.detail && <span>{server.detail}</span>}</div></div>)}</div></section>}
            </div>
          </main>
        </div>
      </section>
    </div>,
    document.body,
  )
}

function DirectProfilePanel({ contact, onOpenFullProfile }: { contact: string; onOpenFullProfile: (tab?: ProfileTab) => void }) {
  const initials = contact.slice(0, 2).toUpperCase()
  const contactOnline = directContactOnline(contact)
  return (
    <aside className="native-dm-profile-panel">
      <div className="native-dm-profile-cover" />
      <div className="native-dm-profile-avatar"><Avatar initials={initials} online={contactOnline} size="large" /></div>
      <div className="native-dm-profile-actions"><button aria-label="Adicionar amigo"><UserPlus size={16} /></button><button aria-label="Mais opções"><MoreVertical size={18} /></button></div>
      <div className="native-dm-profile-copy"><h2>{contact.toUpperCase()}</h2><p>{contact.toLowerCase()}zin1065</p><div className="native-dm-profile-badges"><span>🎮</span><span>⚔️</span><span>💻</span><span>♟</span></div><div className="native-dm-profile-mutual"><button type="button" className="native-dm-profile-mutual-action" onClick={() => onOpenFullProfile('Amigos mútuos')} aria-label="Abrir amigos mútuos"><span className="native-mutual-avatars" aria-hidden="true">{['M', 'S', 'B'].map((avatar) => <Avatar key={avatar} initials={avatar} size="small" />)}</span><span className="native-mutual-copy">6 amigos mútuos</span></button><span className="native-dm-profile-mutual-separator" aria-hidden="true">·</span><button type="button" className="native-dm-profile-mutual-action" onClick={() => onOpenFullProfile('Servidores mútuos')} aria-label="Abrir servidores mútuos"><span className="native-mutual-copy">5 servidores mútuos</span></button></div></div>
      <div className="native-dm-profile-details"><strong>Sobre mim</strong><p>Disponível para conversar e jogar.</p><strong>Membro desde</strong><p>8 de mai. de 2018</p></div>
      <button className="native-dm-profile-button" onClick={() => onOpenFullProfile('Atividade')}>Ver Perfil Completo</button>
    </aside>
  )
}

function NativeUserProfileMenu({ onClose, triggerRef }: { onClose: () => void; triggerRef: { current: HTMLButtonElement | null } }) {
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node)) return
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('pointerdown', handlePointerDown, true)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('pointerdown', handlePointerDown, true)
    }
  }, [onClose, triggerRef])

  const menuItems = [
    { label: 'Editar perfil', icon: UserRound },
    { label: 'Invisível', icon: Circle, trailing: '!' },
    { label: 'Insígnias', icon: BadgeCheck },
    { label: 'Clipes', icon: Video, trailing: 'chevron' },
    { label: '550 Orbs', icon: Gem, trailing: 'chevron' },
    { label: 'Mudar de conta', icon: UsersRound, trailing: 'chevron' },
    { label: 'Copiar ID do usuário', icon: FilePlus2 },
  ]

  return (
    <div ref={menuRef} className="native-user-profile-menu" role="menu" aria-label="Menu do perfil">
      <div className="native-user-profile-menu-head"><Avatar initials="S" online size="large" /><div><strong>SUBLIME</strong><span>@sublime</span></div></div>
      <button type="button" className="native-user-profile-collection" onClick={onClose}><Gamepad2 size={16} /><span>Coleção de jogos</span><ChevronRight size={16} /></button>
      <div className="native-user-profile-menu-list">
        {menuItems.map(({ label, icon: Icon, trailing }) => <button type="button" key={label} role="menuitem" onClick={onClose}><Icon size={16} /><span>{label}</span>{trailing === '!' && <b aria-label="Status invisível">!</b>}{trailing === 'chevron' && <ChevronRight size={16} />}</button>)}
      </div>
    </div>
  )
}

type SettingsSection = 'Minha conta' | 'Editar perfil' | 'Privacidade e segurança' | 'Notificações' | 'Voz e vídeo' | 'Aparência' | 'Acessibilidade' | 'Idioma e horário' | 'Jogos registrados' | 'Conexões' | 'Atalhos do teclado' | 'Nitro'

const settingsGroups: { title: string; items: { label: SettingsSection; icon: LucideIcon }[] }[] = [
  { title: 'Conta', items: [{ label: 'Minha conta', icon: UserRound }, { label: 'Editar perfil', icon: UsersRound }, { label: 'Privacidade e segurança', icon: ShieldCheck }] },
  { title: 'Aplicativo', items: [{ label: 'Notificações', icon: Bell }, { label: 'Voz e vídeo', icon: Volume2 }, { label: 'Aparência', icon: Palette }, { label: 'Acessibilidade', icon: SlidersHorizontal }, { label: 'Idioma e horário', icon: Compass }] },
  { title: 'Atividade', items: [{ label: 'Jogos registrados', icon: Gamepad2 }, { label: 'Conexões', icon: Link2 }, { label: 'Atalhos do teclado', icon: Keyboard }] },
  { title: 'Cobrança', items: [{ label: 'Nitro', icon: Gem }] },
]

const nativeSettingsProfile = { id: 'native-user', username: 'sublime', display_name: 'SUBLIME' }

function SettingsAccountContent() {
  return (
    <>
      <div className="native-settings-card native-settings-profile-card">
        <Avatar initials="S" online size="large" />
        <div className="native-settings-profile-copy"><strong>SUBLIME</strong><span>sublime</span><small>Disponível para conversar e jogar.</small></div>
        <button className="native-settings-secondary-button">Editar perfil</button>
      </div>

      <section className="native-settings-card">
        <h3>Informações da conta</h3>
        <div className="native-settings-row"><div><strong>Nome de usuário</strong><span>SUBLIME</span></div><button className="native-settings-secondary-button">Editar</button></div>
        <div className="native-settings-row"><div><strong>E-mail</strong><span>••••••••@example.com</span></div><button className="native-settings-secondary-button">Mostrar</button></div>
        <div className="native-settings-row"><div><strong>Telefone</strong><span>Não adicionado</span></div><button className="native-settings-secondary-button">Adicionar</button></div>
      </section>

      <section className="native-settings-card">
        <h3>Senha e segurança</h3>
        <div className="native-settings-row"><div><strong>Senha</strong><span>Proteja sua conta com uma senha forte.</span></div><button className="native-settings-secondary-button">Mudar senha</button></div>
        <div className="native-settings-row"><div><strong>Autenticação multifatorial</strong><span>Adicione uma camada extra de segurança.</span></div><button className="native-settings-secondary-button">Configurar</button></div>
      </section>

      <section className="native-settings-card native-settings-danger-card">
        <h3>Status da conta</h3>
        <div className="native-settings-row"><div><strong>Desativar conta</strong><span>Pause sua conta temporariamente.</span></div><button className="native-settings-danger-button">Desativar</button></div>
        <div className="native-settings-row"><div><strong>Excluir conta</strong><span>Encerre sua conta permanentemente.</span></div><button className="native-settings-danger-button">Excluir</button></div>
      </section>
    </>
  )
}

function SettingsGenericContent({ section }: { section: SettingsSection }) {
  const descriptions: Record<SettingsSection, string> = {
    'Minha conta': 'Gerencie suas informações pessoais e a segurança da sua conta.',
    'Editar perfil': 'Personalize como você aparece para outras pessoas no POLCORD.',
    'Privacidade e segurança': 'Controle quem pode entrar em contato com você e como seus dados são usados.',
    Notificações: 'Escolha quando o POLCORD deve avisar você.',
    'Voz e vídeo': 'Configure entrada, saída e qualidade das suas chamadas.',
    Aparência: 'Ajuste o tema, a densidade e a aparência do aplicativo.',
    Acessibilidade: 'Personalize animações, contraste e recursos de acessibilidade.',
    'Idioma e horário': 'Escolha o idioma e o formato de data do aplicativo.',
    'Jogos registrados': 'Gerencie os jogos reconhecidos pelo POLCORD.',
    Conexões: 'Veja e gerencie contas conectadas.',
    'Atalhos do teclado': 'Configure atalhos para ações frequentes.',
    Nitro: 'Confira os benefícios e a assinatura do POLCORD Nitro.',
  }
  return (
    <>
      <p className="native-settings-description">{descriptions[section]}</p>
      <section className="native-settings-card">
        <h3>Preferências</h3>
        <div className="native-settings-row"><div><strong>Ativar esta seção</strong><span>Use as opções de {section.toLowerCase()} no aplicativo.</span></div><button className="native-settings-toggle is-on" aria-label="Ativado"><span /></button></div>
        <div className="native-settings-row"><div><strong>Mostrar confirmações</strong><span>Peça confirmação antes de aplicar mudanças importantes.</span></div><button className="native-settings-toggle" aria-label="Desativado"><span /></button></div>
      </section>
      <section className="native-settings-card">
        <h3>Atalhos rápidos</h3>
        <div className="native-settings-row"><div><strong>Restaurar padrão</strong><span>Volte às preferências recomendadas do POLCORD.</span></div><button className="native-settings-secondary-button">Restaurar</button></div>
      </section>
    </>
  )
}

function SettingsView({ onClose }: { onClose: () => void }) {
  const [section, setSection] = useState<SettingsSection>('Minha conta')
  const [search, setSearch] = useState('')
  const normalizedSearch = search.trim().toLowerCase()
  const visibleGroups = settingsGroups.map((group) => ({ ...group, items: group.items.filter((item) => !normalizedSearch || item.label.toLowerCase().includes(normalizedSearch)) })).filter((group) => group.items.length)

  return (
    <section className="native-settings-page" aria-label="Configurações do usuário">
      <aside className="native-settings-sidebar">
        <div className="native-settings-sidebar-title"><Settings size={18} /><strong>Configurações do usuário</strong></div>
        <label className="native-settings-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar" aria-label="Buscar nas configurações" /></label>
        <nav className="native-settings-nav" aria-label="Páginas de configurações">
          {visibleGroups.map((group) => <div className="native-settings-group" key={group.title}><span>{group.title}</span>{group.items.map(({ label, icon: Icon }) => <button key={label} className={section === label ? 'is-active' : ''} onClick={() => setSection(label)}><Icon size={16} /><span>{label}</span></button>)}</div>)}
        </nav>
        <button className="native-settings-logout"><LogOut size={16} />Sair</button>
      </aside>
      <div className="native-settings-content">
        <div className="native-settings-content-inner">
          <header className="native-settings-header"><div><span className="native-settings-eyebrow">Configurações do usuário</span><h1>{section}</h1></div><button className="native-settings-close" onClick={onClose} aria-label="Fechar configurações" title="Fechar configurações"><X size={18} /></button></header>
          {section === 'Minha conta' ? <SettingsAccountContent /> : <SettingsGenericContent section={section} />}
        </div>
      </div>
    </section>
  )
}

export default function NativeApp() {
  const [activeServer, setActiveServer] = useState('Início')
  const [activeMenu, setActiveMenu] = useState('Amigos')
  const [filter, setFilter] = useState('Todos')
  const [query, setQuery] = useState('')
  const [selectedFriend, setSelectedFriend] = useState<string | null>(null)
  const [activeDm, setActiveDm] = useState<string | null>(null)
  const [directMessageOrder, setDirectMessageOrder] = useState(directMessages)
  const [muted, setMuted] = useState(false)
  const [showAddFriend, setShowAddFriend] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null)
  const [profileModalContact, setProfileModalContact] = useState<string | null>(null)
  const [profileModalTab, setProfileModalTab] = useState<ProfileTab>('Atividade')
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const update = await check()
          setUpdateAvailable(Boolean(update))
        } catch (error) {
          console.warn('Não foi possível verificar ou instalar uma atualização do POLCORD.', error)
        }
      })()
    }, 3000)

    return () => window.clearTimeout(timer)
  }, [])

  const handleUpdate = async () => {
    if (isUpdating) return
    setIsUpdating(true)
    try {
      const update = await check()
      if (!update) {
        setUpdateAvailable(false)
        return
      }
      await update.downloadAndInstall()
      await relaunch()
    } catch (error) {
      console.warn('Não foi possível instalar a atualização do POLCORD.', error)
      setUpdateAvailable(true)
    } finally {
      setIsUpdating(false)
    }
  }

  const visibleFriends = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim()
    return friends.filter((friend) => {
      const matchesQuery = !normalizedQuery || `${friend.name} ${friend.note}`.toLowerCase().includes(normalizedQuery)
      const matchesFilter = filter === 'Todos' || (filter === 'Disponível' ? friend.online : !friend.online)
      return matchesQuery && matchesFilter
    })
  }, [filter, query])

  const openDirectMessage = (name: string) => {
    setActiveDm(name)
    setActiveMenu('Amigos')
    setShowAddFriend(false)
    setProfileModalContact(null)
    setSettingsOpen(false)
  }

  return (
    <div className="native-window">
      <div className="native-titlebar">
        <div className="native-titlebar-spacer" data-tauri-drag-region onDoubleClick={() => void getCurrentWindow().toggleMaximize()} />
        <div className="native-window-controls" onDoubleClick={(event) => event.stopPropagation()}>
          <button className="native-window-control native-window-control--minimize" aria-label="Minimizar" onClick={() => void getCurrentWindow().minimize()}><Circle size={13} fill="currentColor" strokeWidth={2} /></button>
          <button className="native-window-control native-window-control--maximize" aria-label="Maximizar" onClick={() => void getCurrentWindow().toggleMaximize()}><Circle size={13} fill="currentColor" strokeWidth={2} /></button>
          <button className="native-window-control native-window-control--close" aria-label="Fechar" onClick={() => void getCurrentWindow().close()}><Circle size={13} fill="currentColor" strokeWidth={2} /></button>
        </div>
      </div>
      <div className={`native-shell${activeMenu === 'Página do Nitro' ? ' native-shell--nitro' : ''}${settingsOpen ? ' native-shell--settings' : ''}`}>
      <aside className="native-server-rail" aria-label="Navegação principal">
        <div className="native-rail-logo" aria-label="POLCORD">P</div>
        <div className="native-rail-separator" />
        {serverButtons.map(({ label, icon, active }) => (
          <IconButton key={label} label={label} icon={icon} active={activeServer === label || active} onClick={() => setActiveServer(label)} />
        ))}
        <div className="native-rail-separator" />
        <IconButton label="Adicionar servidor" icon={Plus} />
        <IconButton label="Explorar servidores" icon={Compass} />
        <div className="native-rail-spacer" />
      </aside>

      <aside className="native-sidebar">
        <div className="native-sidebar-search">
          <div className="native-sidebar-search-field">
            <Search size={16} />
            <input placeholder="Encontre ou comece uma conversa" aria-label="Encontre ou comece uma conversa" />
          </div>
        </div>
        <nav className="native-menu" aria-label="Menu do usuário">
          {menuButtons.map(({ label, icon: Icon, badge }) => (
            <button key={label} className={`native-menu-item${activeMenu === label && !showAddFriend && !activeDm && !settingsOpen ? ' is-active' : ''}`} onClick={() => { setActiveMenu(label); setShowAddFriend(false); setActiveDm(null); setProfileModalContact(null); setSettingsOpen(false) }}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {badge && <small>{badge}</small>}
            </button>
          ))}
        </nav>

        <div className="native-sidebar-divider" />
        <div className="native-dm-heading">
          <span>Mensagens diretas</span>
          <button aria-label="Nova mensagem"><Plus size={17} /></button>
        </div>
        <div className="native-dm-list">
          {directMessageOrder.map((name) => (
            <button className={`native-dm-row${activeDm === name ? ' is-active' : ''}`} key={name} onClick={() => openDirectMessage(name)}>
              <Avatar initials={name.slice(0, 2).toUpperCase()} online={directContactOnline(name)} size="small" />
              <span>{name}</span>
              {name === 'Discord' && <b>OFICIAL</b>}
            </button>
          ))}
        </div>

        <div className="native-user-dock">
          <button ref={profileTriggerRef} type="button" className="native-user-profile-trigger" aria-expanded={profileMenuOpen} aria-haspopup="menu" onClick={() => setProfileMenuOpen((open) => !open)}>
            <Avatar initials="S" online size="medium" />
            <div className="native-user-copy"><strong>SUBLIME</strong><span>Invisível</span></div>
          </button>
          <div className="native-user-actions">
            <button className={`native-dock-action${muted ? ' is-muted' : ''}`} aria-label={muted ? 'Ativar microfone' : 'Silenciar microfone'} onClick={() => setMuted(!muted)}>
              {muted ? <MicOff size={17} /> : <Mic size={17} />}
            </button>
            <button className="native-dock-action" aria-label="Configurações de áudio"><ChevronDown size={16} /></button>
            <button className="native-dock-action" aria-label="Desativar som"><Headphones size={17} /></button>
            <button className={`native-dock-action${settingsOpen ? ' is-active' : ''}`} aria-label="Configurações" onClick={() => { setProfileMenuOpen(false); setSettingsOpen(true); setActiveDm(null); setProfileModalContact(null); setShowAddFriend(false) }}><Settings size={18} /></button>
          </div>
        </div>
        {profileMenuOpen && <NativeUserProfileMenu triggerRef={profileTriggerRef} onClose={() => setProfileMenuOpen(false)} />}
      </aside>

      <main className={`native-main${activeMenu === 'Página do Nitro' ? ' native-main--nitro' : ''}${settingsOpen ? ' native-main--settings' : ''}`}>
        {settingsOpen ? <SettingsPanel profile={nativeSettingsProfile} backupAccountId={null} backupAuthUser={null} appearance={{ region: 'Nenhuma' }} onClose={() => setSettingsOpen(false)} onEditProfile={() => setSettingsOpen(false)} onNameChange={async () => false} onLogout={() => setSettingsOpen(false)} onDeleteAccount={async () => false} onNotice={() => {}} /> : activeMenu === 'Página do Nitro' ? <NitroView /> : activeDm ? <DirectMessageView contact={activeDm} onMessageSent={() => setDirectMessageOrder((current) => [activeDm, ...current.filter((item) => item !== activeDm)])} /> : showAddFriend ? <>
        <header className="native-main-header">
          <div className="native-title"><UsersRound size={18} /><strong>Amigos</strong></div>
          <div className="native-header-tabs">
            {['Disponível', 'Todos'].map((item) => <button key={item} className="" onClick={() => { setFilter(item); setShowAddFriend(false) }}>{item}</button>)}
            <button className="native-add-friend is-active" onClick={() => { setActiveDm(null); setShowAddFriend(true) }}><Plus size={15} />Adicionar amigo</button>
          </div>
          <div className="native-header-actions">
            <IconButton label="Caixa de entrada" icon={MessageCircle} />
            {updateAvailable && <button className="native-update-button" type="button" aria-label={isUpdating ? 'Atualizando aplicativo' : 'Baixar atualização'} title={isUpdating ? 'Atualizando aplicativo' : 'Baixar atualização'} onClick={() => void handleUpdate()} disabled={isUpdating}>{isUpdating ? <LoaderCircle size={17} className="is-spinning" /> : <Download size={17} />}<span>{isUpdating ? 'Atualizando' : 'Atualizar'}</span></button>}
            <IconButton label="Notificações" icon={Bell} />
          </div>
        </header>
        <AddFriendView />
        </> : <>
        <header className="native-main-header">
          <div className="native-title"><UsersRound size={18} /><strong>Amigos</strong></div>
          <div className="native-header-tabs">
            {['Disponível', 'Todos'].map((item) => <button key={item} className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>{item}</button>)}
            <button className="native-add-friend" onClick={() => { setActiveDm(null); setShowAddFriend(true) }}><Plus size={15} />Adicionar amigo</button>
          </div>
          <div className="native-header-actions">
            <IconButton label="Caixa de entrada" icon={MessageCircle} />
            {updateAvailable && <button className="native-update-button" type="button" aria-label={isUpdating ? 'Atualizando aplicativo' : 'Baixar atualização'} title={isUpdating ? 'Atualizando aplicativo' : 'Baixar atualização'} onClick={() => void handleUpdate()} disabled={isUpdating}>{isUpdating ? <LoaderCircle size={17} className="is-spinning" /> : <Download size={17} />}<span>{isUpdating ? 'Atualizando' : 'Atualizar'}</span></button>}
            <IconButton label="Notificações" icon={Bell} />
          </div>
        </header>

        <section className="native-friends-panel">
          <div className="native-friend-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar" aria-label="Buscar amigos" />{query && <button aria-label="Limpar busca" onClick={() => setQuery('')}><X size={16} /></button>}</div>
          <div className="native-list-heading"><span>{filter === 'Disponível' ? 'Disponível' : filter === 'Todos' ? 'Online — 97' : 'Ausente — 14'}</span><SlidersHorizontal size={16} /></div>
          <div className="native-friend-list">
            {visibleFriends.map((friend) => (
              <button
                className={`native-friend-row${selectedFriend === friend.name ? ' is-selected' : ''}`}
                key={friend.name}
                aria-pressed={selectedFriend === friend.name}
                onClick={() => openDirectMessage(friend.name)}
              >
                <Avatar initials={friend.initials} online={friend.online} size="medium" />
                <span className="native-friend-copy"><strong>{friend.name} {friend.tag && <em>{friend.tag}</em>}</strong><small>{friend.note}</small></span>
                <span className="native-friend-actions"><MessageCircle size={18} /><MoreVertical size={18} /></span>
              </button>
            ))}
            {!visibleFriends.length && <div className="native-empty">Nenhum amigo encontrado.</div>}
          </div>
        </section>
        </>}
      </main>

      {!settingsOpen && activeMenu !== 'Página do Nitro' && (activeDm ? <DirectProfilePanel contact={activeDm} onOpenFullProfile={(tab = 'Atividade') => { setProfileModalTab(tab); setProfileModalContact(activeDm) }} /> : <aside className="native-active-panel">
        <div className="native-active-heading"><strong>Ativo agora</strong></div>
        <div className="native-active-list">
          {activeCards.map((card) => (
            <article className="native-active-card" key={card.name}>
              <div className="native-active-top"><Avatar initials={card.initials} online size="medium" /><div><strong>{card.name}</strong><span>{card.detail}</span></div><Volume2 size={15} /></div>
              {card.avatars && <div className="native-card-avatars">{card.avatars.map((avatar) => <Avatar key={avatar} initials={avatar} size="small" />)}</div>}
              {card.activity && <div className="native-card-activity"><Gamepad2 size={16} /><div><strong>{card.activity}</strong><span>{card.detail}</span></div></div>}
            </article>
          ))}
        </div>
      </aside>)}
      </div>
      {profileModalContact && <DirectProfileModal contact={profileModalContact} initialTab={profileModalTab} onClose={() => setProfileModalContact(null)} />}
    </div>
  )
}
