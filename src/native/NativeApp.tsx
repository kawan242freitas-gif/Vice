import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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
  ChevronUp,
  Circle,
  Compass,
  Copy,
  CreditCard,
  FilePlus2,
  Flag,
  Gift,
  Gamepad2,
  Headphones,
  Gem,
  Hash as HashIcon,
  Heart,
  Image as ImageIcon,
  Keyboard,
  Link2,
  LogOut,
  Download,
  EyeOff,
  CalendarPlus,
  ListChecks,
  LoaderCircle,
  Mic,
  MessageCircle,
  MapPin,
  MonitorUp,
  Puzzle,
  MoreVertical,
  Plus,
  Palette,
  Pencil,
  Phone,
  PhoneOff,
  Pin,
  Play,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Smile,
  SmilePlus,
  Sparkles,
  Star,
  ShieldCheck,
  Upload,
  Trash2,
  UserRound,
  UserPlus,
  UsersRound,
  Video,
  Volume2,
  WandSparkles,
  X,
  Zap,
  MoreHorizontal,
  Reply,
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

const nativeServers = [
  { label: 'Projeto X', initials: 'PX', tone: 'violet' },
  { label: 'PAQUISTÃO PKRL', initials: 'PK', tone: 'green' },
  { label: 'BRAVA', initials: 'BR', tone: 'blue' },
  { label: 'DIESEL', initials: 'DS', tone: 'orange' },
]

const menuButtons: { label: string; icon: LucideIcon; badge?: string }[] = [
  { label: 'Amigos', icon: UsersRound },
  { label: 'Página do Nitro', icon: Gem },
  { label: 'Loja', icon: ShoppingBag, badge: 'DIA 6' },
  { label: 'Missões', icon: Zap },
]

function Avatar({ initials, online = false, status, size = 'medium', onClick, ariaLabel }: { initials: string; online?: boolean; status?: ProfileStatus; size?: 'small' | 'medium' | 'large'; onClick?: () => void; ariaLabel?: string }) {
  const statusClass = status === 'Ausente' ? 'idle' : status === 'Não perturbar' ? 'dnd' : status === 'Invisível' ? 'invisible' : status ? 'online' : online ? 'online' : 'offline'
  return (
    <span className={`native-avatar native-avatar--${size}`} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} aria-label={onClick ? ariaLabel : undefined} aria-hidden={onClick ? undefined : true} onClick={onClick} onKeyDown={onClick ? (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick() } } : undefined}>
      <span>{initials}</span>
      <i className={`native-status native-status--${statusClass}`} />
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

type DirectMessage = { author: string; text: string; time: string; own?: boolean; kind?: 'text' | 'sticker' | 'image' | 'audio' | 'reacted'; attachment?: { type: 'audio' | 'image' | 'sticker'; url?: string; label?: string } }

const nativeEmojiGroups = [
  { label: 'Smileys & People', items: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🫡', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕'] },
  { label: 'Animals & Nature', items: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🦄', '🐝', '🦋', '🐌', '🐞', '🐠', '🐟', '🐬', '🐳', '🌸', '🌹', '🌻', '🌈', '✨', '🔥', '🌙', '⭐'] },
  { label: 'Food & Objects', items: ['🍎', '🍓', '🍕', '🍔', '🍟', '🌭', '🍿', '🍩', '🍪', '🎂', '☕', '🍺', '🎮', '🎧', '🎵', '🎤', '🏆', '💎', '💡', '📌', '✅', '❌', '⚠️', '🚀', '💜', '💙', '💚', '💛', '🖤', '🤍', '❤️', '💔', '💯', '🙏', '👏', '👍', '👎', '👀'] },
]

const nativeStickerItems = [
  { label: 'eu hein', glyph: '😳', tone: 'blue' },
  { label: 'quem não deve', glyph: '🙅', tone: 'pink' },
  { label: 'continua', glyph: '🐈', tone: 'dark' },
  { label: 'vida boa', glyph: '🌴', tone: 'green' },
  { label: 'quem?', glyph: '🧐', tone: 'gold' },
  { label: 'não nasci ontem', glyph: '😼', tone: 'violet' },
  { label: 'de boa', glyph: '😎', tone: 'teal' },
  { label: 'me ajuda', glyph: '🥺', tone: 'red' },
]

const nativeGifItems = [
  { label: 'risada', glyph: '😂', tone: 'orange' },
  { label: 'aplausos', glyph: '👏', tone: 'blue' },
  { label: 'surpresa', glyph: '😮', tone: 'purple' },
  { label: 'dançando', glyph: '🕺', tone: 'pink' },
  { label: 'comemorando', glyph: '🎉', tone: 'green' },
  { label: 'olá', glyph: '👋', tone: 'gold' },
]

const nativeQuickReactionDefaults = ['👍', '❤️', '😂', '🔥', '👏', '😄', '🎉', '😮']

function NativeMessageActions({ quickEmojis, onReact, onMore }: { quickEmojis: string[]; onReact: (emoji: string) => void; onMore: () => void }) {
  return <div className="native-message-actions" aria-label="Ações da mensagem">
    {quickEmojis.map((emoji) => <button type="button" key={emoji} aria-label={`Reagir com ${emoji}`} title={`Reagir com ${emoji}`} onClick={() => onReact(emoji)}>{emoji}</button>)}
    <button type="button" aria-label="Adicionar reação" title="Adicionar reação"><SmilePlus size={15} /></button>
    <button type="button" aria-label="Responder" title="Responder"><Reply size={15} /></button>
    <button type="button" aria-label="Mais opções" title="Mais opções" onClick={(event) => { event.stopPropagation(); onMore() }}><MoreHorizontal size={15} /></button>
  </div>
}

function NativeMessageDateDivider({ date }: { date: string }) {
  return <div className="native-direct-date"><span>{date}</span></div>
}

function NativeTextMessageMenu({ variant = 'text', onClose, onPin }: { variant?: 'text' | 'sticker' | 'image' | 'reacted'; onClose: () => void; onPin?: () => void }) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number; maxHeight: number } | null>(null)
  const items = [
    { label: 'Adicionar reação', icon: Smile, arrow: true },
    ...(variant === 'reacted' ? [{ label: 'Ver reações', icon: Smile, divider: true }] : []),
    ...(variant === 'text' || variant === 'image' ? [{ label: 'Editar mensagem', icon: Pencil }] : []),
    { label: 'Responder', icon: Reply },
    { label: 'Encaminhar', icon: ArrowRight },
    ...(variant === 'text' ? [{ label: 'Copiar texto', icon: Copy, divider: true }] : []),
    { label: 'Fixar mensagem', icon: Pin, divider: true },
    { label: 'Favoritar mensagem', icon: Star },
    { label: 'Criar lembrete', icon: Bell, arrow: true },
    { label: 'Apps', icon: Puzzle, arrow: true },
    { label: 'Marcar como não lido', icon: CheckCircle2 },
    { label: 'Copiar link da mensagem', icon: Link2 },
    { label: 'Falar mensagem', icon: Volume2 },
  ]

  useLayoutEffect(() => {
    const reposition = () => {
      const menu = menuRef.current
      const anchor = menu?.closest<HTMLElement>('.native-direct-message, .native-server-message')
      if (!menu || !anchor) return
      const anchorRect = anchor.getBoundingClientRect()
      const menuRect = menu.getBoundingClientRect()
      const contentRoot = menu.closest<HTMLElement>('.native-direct-page, .native-server-main')
      const header = contentRoot?.querySelector<HTMLElement>('.native-direct-header, .native-server-chat-header')
      const composer = contentRoot?.querySelector<HTMLElement>('.native-direct-composer')
      const topBoundary = Math.max(12, (header?.getBoundingClientRect().bottom ?? 12) + 8)
      const bottomBoundary = Math.min(window.innerHeight - 12, (composer?.getBoundingClientRect().top ?? window.innerHeight) - 8)
      const availableHeight = Math.max(120, bottomBoundary - topBoundary)
      const menuHeight = Math.min(menuRect.height, availableHeight)
      const gap = 8
      const shouldOpenAbove = anchorRect.top + 30 + menuHeight > bottomBoundary
      const rawTop = shouldOpenAbove ? bottomBoundary - menuHeight : anchorRect.top + 30
      const maxTop = Math.max(topBoundary, bottomBoundary - menuHeight)
      const top = Math.min(Math.max(rawTop, topBoundary), maxTop)
      const rawLeft = anchorRect.right - menuRect.width - gap
      const maxLeft = Math.max(12, window.innerWidth - menuRect.width - 12)
      const left = Math.min(Math.max(rawLeft, 12), maxLeft)
      setMenuPosition({ top, left, maxHeight: availableHeight })
    }
    reposition()
    window.addEventListener('resize', reposition)
    return () => window.removeEventListener('resize', reposition)
  }, [])

  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return
      const target = event.target instanceof Element ? event.target : null
      if (!menuRef.current?.contains(event.target) && !target?.closest('.native-message-actions')) onClose()
    }
    document.addEventListener('pointerdown', closeOnOutsideClick, true)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick, true)
  }, [onClose])

  return <div ref={menuRef} style={menuPosition ? { top: menuPosition.top, left: menuPosition.left, maxHeight: menuPosition.maxHeight } : undefined} className={`native-message-more-menu${menuPosition ? ' is-positioned' : ''}`} role="menu" aria-label="Ações da mensagem" onClick={(event) => event.stopPropagation()}>
    <div className="native-message-more-reactions"><button type="button" aria-label="Reagir com aprovação">✅</button><button type="button" aria-label="Reagir com coração">❤️</button><button type="button" aria-label="Reagir com risada">😂</button><button type="button" aria-label="Adicionar reação"><SmilePlus size={16} /></button></div>
    <div className="native-message-more-list">{items.map(({ label, icon: Icon, arrow, divider }) => <button type="button" role="menuitem" className={divider ? 'has-divider' : ''} key={label} onClick={label === 'Fixar mensagem' ? () => { onPin?.(); onClose() } : undefined}><Icon size={16} /><span>{label}</span>{arrow && <ChevronRight size={15} />}</button>)}<button type="button" role="menuitem" className="is-danger has-divider">{variant === 'reacted' ? <Flag size={16} /> : <Trash2 size={16} />}<span>{variant === 'reacted' ? 'Denunciar mensagem' : 'Excluir mensagem'}</span></button><button type="button" role="menuitem" className="has-divider"><Copy size={16} /><span>Copiar ID da mensagem</span></button></div>
  </div>
}

type NativeExpressionTab = 'GIFs' | 'Figurinha' | 'Emoji'

function NativeExpressionMenu({ tab, onTabChange, query, onQueryChange, onPick, onClose }: { tab: NativeExpressionTab; onTabChange: (tab: NativeExpressionTab) => void; query: string; onQueryChange: (query: string) => void; onPick: (value: string) => void; onClose: () => void }) {
  const filteredEmoji = nativeEmojiGroups.map((group) => ({ ...group, items: group.items.filter((emoji) => !query.trim() || emoji.includes(query.trim())) })).filter((group) => group.items.length)
  const filteredStickers = nativeStickerItems.filter((item) => !query.trim() || item.label.includes(query.trim().toLocaleLowerCase('pt-BR')))
  const filteredGifs = nativeGifItems.filter((item) => !query.trim() || item.label.includes(query.trim().toLocaleLowerCase('pt-BR')))
  const tabs: NativeExpressionTab[] = ['GIFs', 'Figurinha', 'Emoji']

  return <section className="native-expression-menu" role="dialog" aria-label="Seletor de expressões">
    <aside className="native-expression-server-rail" aria-label="Servidores do seletor"><button type="button" className="native-expression-server is-home" aria-label="Mensagens diretas">P</button>{nativeServers.map((server, index) => <button type="button" key={server.label} className={`native-expression-server is-${server.tone}${index === 0 ? ' is-active' : ''}`} aria-label={server.label} title={server.label}>{server.initials}</button>)}</aside>
    <div className="native-expression-content">
      <div className="native-expression-tabs" role="tablist" aria-label="Tipo de expressão">{tabs.map((item) => <button type="button" role="tab" aria-selected={tab === item} className={tab === item ? 'is-active' : ''} key={item} onClick={() => onTabChange(item)}>{item}</button>)}</div>
      <div className="native-expression-search"><Search size={16} /><input autoFocus value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder={tab === 'Emoji' ? 'Pesquisar emoji' : tab === 'Figurinha' ? 'Buscar figurinha' : 'Buscar GIF'} aria-label={`Buscar ${tab}`} /></div>
      {tab === 'Emoji' && <>
      <div className="native-expression-categories" aria-label="Categorias de emoji"><button type="button" className="is-active">◔</button><button type="button">☺</button><button type="button">🐱</button><button type="button">🍔</button><button type="button">⚽</button><button type="button">💡</button><button type="button">🚩</button></div>
      <div className="native-expression-section-title"><span>Utilizados com frequência</span><ChevronDown size={15} /></div>
      <div className="native-expression-emoji-grid">{filteredEmoji.flatMap((group) => group.items).slice(0, query ? 120 : 48).map((emoji, index) => <button type="button" key={`${emoji}-${index}`} aria-label={`Usar ${emoji}`} onClick={() => onPick(emoji)}>{emoji}</button>)}</div>
      {!filteredEmoji.length && <p className="native-expression-empty">Nenhum emoji encontrado.</p>}
      </>}
      {tab === 'Figurinha' && <>
      <div className="native-expression-section-title"><span>Utilizados com frequência</span><ChevronRight size={15} /></div>
      <div className="native-expression-sticker-server"><span>🙂</span><div><strong>Projeto X</strong><small>Figurinhas disponíveis nesta conversa</small></div><button type="button" onClick={() => onClose()}>Gerenciar figurinhas</button></div>
      <div className="native-expression-sticker-grid">{filteredStickers.map((item) => <button type="button" key={item.label} className={`native-expression-sticker is-${item.tone}`} onClick={() => onPick(item.glyph)}><strong>{item.glyph}</strong><span>{item.label}</span></button>)}</div>
      {!filteredStickers.length && <p className="native-expression-empty">Nenhuma figurinha encontrada.</p>}
      </>}
      {tab === 'GIFs' && <>
      <div className="native-expression-section-title"><span>GIFs populares</span><ChevronRight size={15} /></div>
      <div className="native-expression-gif-grid">{filteredGifs.map((item) => <button type="button" key={item.label} className={`native-expression-gif is-${item.tone}`} onClick={() => onPick(item.glyph)}><strong>{item.glyph}</strong><span>{item.label}</span></button>)}</div>
      {!filteredGifs.length && <p className="native-expression-empty">Nenhum GIF encontrado.</p>}
      </>}
      <div className="native-expression-footer"><Smile size={17} /><span>{tab === 'Emoji' ? 'Selecione para inserir na conversa' : 'Conteúdo local de demonstração'}</span><kbd>ESC</kbd></div>
    </div>
  </section>
}

function DirectConversationActions({ onTogglePinned, onToggleProfile, profileOpen, pinnedOpen }: { onTogglePinned: () => void; onToggleProfile: () => void; profileOpen: boolean; pinnedOpen: boolean }) {
  return <div className="native-direct-actions native-global-direct-actions">
    <button aria-label="Iniciar chamada"><Phone size={18} /></button>
    <button aria-label="Iniciar vídeo"><Video size={18} /></button>
    <button aria-label="Mensagens fixadas" aria-expanded={pinnedOpen} className={pinnedOpen ? 'is-active' : ''} onClick={onTogglePinned}><Pin size={18} /></button>
    <button aria-label={profileOpen ? 'Ocultar perfil' : 'Mostrar perfil'} aria-expanded={profileOpen} className={profileOpen ? 'is-active' : ''} onClick={onToggleProfile}><UsersRound size={18} /></button>
    <label className="native-direct-search"><input placeholder="Buscar na conversa" aria-label="Buscar na conversa" /><Search size={17} /></label>
  </div>
}

function NativePinnedAttachment({ attachment }: { attachment: NonNullable<DirectMessage['attachment']> }) {
  if (attachment.type === 'audio') return <div className="native-pinned-audio"><button type="button" aria-label="Reproduzir áudio"><Play size={15} fill="currentColor" /></button><span>··········</span><small>0:05</small><b>1x</b><Volume2 size={17} /></div>
  if (attachment.type === 'sticker') return <div className="native-pinned-sticker"><span>{attachment.label || '🎨'}</span></div>
  return attachment.url ? <img className="native-pinned-image" src={attachment.url} alt={attachment.label || 'Imagem anexada'} /> : <div className="native-pinned-image native-pinned-image--placeholder"><ImageIcon size={32} /><span>{attachment.label || 'Imagem anexada'}</span></div>
}

type NativePinnedItem = { message: DirectMessage; id: string }

function NativePinnedMessagesPanel({ items, onClose, onJump, onRequestUnpin, emptyText = <>Esta mensagem direta não tem<br />mensagens fixadas... ainda.</> }: { items: NativePinnedItem[]; onClose: () => void; onJump: (id: string) => void; onRequestUnpin: (item: NativePinnedItem) => void; emptyText?: React.ReactNode }) {
  const panelRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return
      const target = event.target instanceof Element ? event.target : null
      if (!panelRef.current?.contains(event.target) && !target?.closest('button[aria-label="Mensagens fixadas"]')) onClose()
    }
    document.addEventListener('pointerdown', closeOnOutsideClick, true)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick, true)
  }, [onClose])

  return <section ref={panelRef} className="native-pinned-panel" aria-label="Mensagens fixadas">
    <header><div><Pin size={19} /><strong>Mensagens fixadas</strong></div><button type="button" aria-label="Fechar mensagens fixadas" onClick={onClose}><X size={17} /></button></header>
    {items.length ? <div className="native-pinned-list">{items.map(({ message, id }) => { const attachment = message.attachment ?? (message.kind === 'image' ? { type: 'image' as const } : message.kind === 'sticker' ? { type: 'sticker' as const } : message.kind === 'audio' ? { type: 'audio' as const } : undefined); return <article className="native-pinned-message" key={id}><Avatar initials={message.author.slice(0, 2).toUpperCase()} online size="medium" /><div className="native-pinned-content"><div className="native-pinned-meta"><strong>{message.author}</strong><span>{message.kind === 'sticker' ? '🎨' : ''}</span><span>{message.time}</span></div>{message.text && <p>{message.text}</p>}{attachment && <NativePinnedAttachment attachment={attachment} />}</div><div className="native-pinned-actions"><button type="button" onClick={() => onJump(id)}>Ir para mensagem</button><button type="button" aria-label="Desafixar mensagem" onClick={() => onRequestUnpin({ message, id })}><X size={17} /></button></div></article> })}</div> : <div className="native-pinned-empty"><Pin size={74} /><p>{emptyText}</p></div>}
    {!items.length && <footer><strong>Fica a dica:</strong><span>Você pode fixar uma mensagem a partir do menu contextual.</span></footer>}
  </section>
}

type NativePinCandidate = NativePinnedItem

function NativePinMessageModal({ candidate, onCancel, onConfirm }: { candidate: NativePinCandidate; onCancel: () => void; onConfirm: () => void }) {
  const { message } = candidate
  const attachment = message.attachment ?? (message.kind === 'image' ? { type: 'image' as const } : message.kind === 'sticker' ? { type: 'sticker' as const } : message.kind === 'audio' ? { type: 'audio' as const } : undefined)
  return <div className="native-pin-confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
    <section className="native-pin-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="native-pin-confirm-title">
      <header><div><Pin size={20} /><h2 id="native-pin-confirm-title">Fixa. Tem que manter isso, viu.</h2></div><button type="button" aria-label="Fechar confirmação" onClick={onCancel}><X size={22} /></button></header>
      <p>Ei! Só confirmando: você quer mesmo fixar essa mensagem no canal atual para eternizá-la em glória?</p>
      <article className="native-pin-confirm-preview"><Avatar initials={message.author.slice(0, 2).toUpperCase()} online size="medium" /><div><div className="native-pinned-meta"><strong>{message.author}</strong><span>{message.time}</span></div>{message.text && <p>{message.text}</p>}{attachment && <NativePinnedAttachment attachment={attachment} />}</div></article>
      <footer><button type="button" onClick={onCancel}>Cancelar</button><button type="button" className="is-confirm" onClick={onConfirm}>Isso. Fixa ela</button></footer>
    </section>
  </div>
}

function NativeUnpinMessageModal({ candidate, onCancel, onConfirm }: { candidate: NativePinnedItem; onCancel: () => void; onConfirm: () => void }) {
  const { message } = candidate
  const attachment = message.attachment ?? (message.kind === 'image' ? { type: 'image' as const } : message.kind === 'sticker' ? { type: 'sticker' as const } : message.kind === 'audio' ? { type: 'audio' as const } : undefined)
  return <div className="native-pin-confirm-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
    <section className="native-pin-confirm-modal native-unpin-confirm-modal" role="dialog" aria-modal="true" aria-labelledby="native-unpin-confirm-title">
      <header><div><Pin size={20} /><h2 id="native-unpin-confirm-title">Desafixar mensagem</h2></div><button type="button" aria-label="Fechar confirmação" onClick={onCancel}><X size={22} /></button></header>
      <p>Deseja mesmo remover essa mensagem fixada?</p>
      <article className="native-pin-confirm-preview"><Avatar initials={message.author.slice(0, 2).toUpperCase()} online size="medium" /><div><div className="native-pinned-meta"><strong>{message.author}</strong><span>{message.time}</span></div>{message.text && <p>{message.text}</p>}{attachment && <NativePinnedAttachment attachment={attachment} />}</div></article>
      <div className="native-unpin-tip"><strong>Fica a dica:</strong><span>Você pode pressionar Shift enquanto clica em desafixar mensagem para ignorar essa confirmação completamente.</span></div>
      <footer><button type="button" onClick={onCancel}>Cancelar</button><button type="button" className="is-danger-confirm" onClick={onConfirm}>Tira ela daí, por favor!</button></footer>
    </section>
  </div>
}

function NativeMessageComposer({ value, onChange, onSubmit, placeholder, ariaLabel }: { value: string; onChange: (value: string) => void; onSubmit: React.FormEventHandler<HTMLFormElement>; placeholder: string; ariaLabel: string }) {
  const [attachmentMenuOpen, setAttachmentMenuOpen] = useState(false)
  const [expressionMenuOpen, setExpressionMenuOpen] = useState(false)
  const [expressionTab, setExpressionTab] = useState<NativeExpressionTab>('Emoji')
  const [expressionQuery, setExpressionQuery] = useState('')
  const attachmentMenuRef = useRef<HTMLDivElement>(null)
  const attachmentInputRef = useRef<HTMLInputElement>(null)
  const expressionMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!attachmentMenuOpen && !expressionMenuOpen) return undefined
    const close = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return
      if (!attachmentMenuRef.current?.contains(event.target)) setAttachmentMenuOpen(false)
      if (!expressionMenuRef.current?.contains(event.target)) setExpressionMenuOpen(false)
    }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { setAttachmentMenuOpen(false); setExpressionMenuOpen(false) } }
    window.addEventListener('pointerdown', close, true)
    window.addEventListener('keydown', escape)
    return () => { window.removeEventListener('pointerdown', close, true); window.removeEventListener('keydown', escape) }
  }, [attachmentMenuOpen, expressionMenuOpen])

  return <form className="native-direct-composer" onSubmit={onSubmit}>
    <div ref={attachmentMenuRef} className="native-attachment-anchor">
      <button type="button" aria-label="Adicionar anexo" aria-haspopup="menu" aria-expanded={attachmentMenuOpen} onClick={() => setAttachmentMenuOpen((open) => !open)}><Plus size={20} /></button>
      {attachmentMenuOpen && <div className="native-attachment-menu" role="menu" aria-label="Anexos">
        <button type="button" role="menuitem" onClick={() => { setAttachmentMenuOpen(false); attachmentInputRef.current?.click() }}><FilePlus2 size={17} /><span>Enviar um arquivo</span></button>
        <button type="button" role="menuitem" onClick={() => setAttachmentMenuOpen(false)}><Upload size={17} /><span>Compartilhe um clipe</span></button>
        <button type="button" role="menuitem" onClick={() => setAttachmentMenuOpen(false)}><MessageCircle size={17} /><span>Criar tópico</span></button>
        <button type="button" role="menuitem" onClick={() => setAttachmentMenuOpen(false)}><ListChecks size={17} /><span>Criar enquete</span></button>
        <button type="button" role="menuitem" onClick={() => setAttachmentMenuOpen(false)}><Puzzle size={17} /><span>Use apps</span></button>
        <button type="button" role="menuitem" onClick={() => setAttachmentMenuOpen(false)}><CalendarPlus size={17} /><span>Agendar mensagem</span><ChevronRight size={15} className="native-attachment-menu-chevron" /></button>
        <button type="button" role="menuitem" onClick={() => setAttachmentMenuOpen(false)}><Mic size={17} /><span>Gravar mensagem de voz</span></button>
      </div>}
      <input ref={attachmentInputRef} type="file" hidden onChange={() => setAttachmentMenuOpen(false)} />
    </div>
    <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={ariaLabel} />
    <div ref={expressionMenuRef} className="native-expression-anchor">
      <button type="button" aria-label="Abrir emojis, GIFs e figurinhas" aria-haspopup="dialog" aria-expanded={expressionMenuOpen} onClick={() => setExpressionMenuOpen((open) => !open)}><Smile size={18} /></button>
      {expressionMenuOpen && <NativeExpressionMenu tab={expressionTab} onTabChange={(tab) => { setExpressionTab(tab); setExpressionQuery('') }} query={expressionQuery} onQueryChange={setExpressionQuery} onPick={(item) => { onChange(`${value}${item}`); setExpressionMenuOpen(false) }} onClose={() => setExpressionMenuOpen(false)} />}
    </div>
  </form>
}

function DirectMessageView({ contact, onMessageSent, onTogglePinned, onToggleProfile, profileOpen, pinnedOpen }: { contact: string; onMessageSent?: () => void; onTogglePinned: () => void; onToggleProfile: () => void; profileOpen: boolean; pinnedOpen: boolean }) {
  const initials = contact.slice(0, 2).toUpperCase()
  const contactOnline = directContactOnline(contact)
  const [draft, setDraft] = useState('')
  const [emojiUsage, setEmojiUsage] = useState<Record<string, number>>({})
  const [openMessageMenu, setOpenMessageMenu] = useState<string | null>(null)
  const [pinnedMessageIds, setPinnedMessageIds] = useState<string[]>([])
  const [pinCandidate, setPinCandidate] = useState<NativePinCandidate | null>(null)
  const [unpinCandidate, setUnpinCandidate] = useState<NativePinnedItem | null>(null)
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null)
  const highlightTimerRef = useRef<number | null>(null)
  const [fallbackQuickEmojis] = useState(() => [...nativeQuickReactionDefaults].sort(() => Math.random() - 0.5).slice(0, 3))
  const [messages, setMessages] = useState<DirectMessage[]>([
    { author: contact, text: 'Oi! Tudo bem por aí?', time: 'Ontem às 20:41' },
    { author: 'Sublime', text: 'Tudo certo! O que você está fazendo?', time: 'Ontem às 20:42', own: true },
    { author: contact, text: 'Preciso de você pra terminar a parte da agenda.', time: 'Ontem às 20:43' },
    { author: 'Sublime', text: 'Pode deixar, vou olhar isso agora.', time: 'Ontem às 20:45', own: true },
  ])
  const quickEmojis = useMemo(() => {
    const frequent = Object.entries(emojiUsage).sort(([, first], [, second]) => second - first).map(([emoji]) => emoji)
    return [...frequent, ...fallbackQuickEmojis.filter((emoji) => !frequent.includes(emoji))].slice(0, 3)
  }, [emojiUsage, fallbackQuickEmojis])

  const useQuickReaction = (emoji: string) => {
    setEmojiUsage((current) => ({ ...current, [emoji]: (current[emoji] ?? 0) + 1 }))
  }

  const pinnedItems = pinnedMessageIds.flatMap((id) => { const message = messages[Number(id)]; return message ? [{ message, id }] : [] })
  const jumpToMessage = (id: string) => {
    onTogglePinned()
    setHighlightedMessageId(id)
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current)
    window.requestAnimationFrame(() => document.getElementById(`native-message-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    highlightTimerRef.current = window.setTimeout(() => setHighlightedMessageId(null), 2000)
  }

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
        <DirectConversationActions onTogglePinned={onTogglePinned} onToggleProfile={onToggleProfile} profileOpen={profileOpen} pinnedOpen={pinnedOpen} />
      </header>
      {pinnedOpen && <NativePinnedMessagesPanel items={pinnedItems} onClose={onTogglePinned} onJump={jumpToMessage} onRequestUnpin={setUnpinCandidate} />}

      <div className="native-direct-messages">
        <div className="native-direct-welcome"><Avatar initials={initials} online={contactOnline} size="large" /><h1>{contact}</h1><p>Este é o começo da sua conversa direta.</p></div>
        {messages.length > 0 && <NativeMessageDateDivider date="1 de dezembro de 2026" />}
        {messages.map((message, index) => (
          <article id={`native-message-${index}`} className={`native-direct-message${message.own ? ' is-own' : ''}${openMessageMenu === `${message.time}-${index}` ? ' has-message-menu' : ''}${highlightedMessageId === `${index}` ? ' is-highlighted' : ''}`} key={`${message.time}-${index}`}>
            <NativeMessageActions quickEmojis={quickEmojis} onReact={useQuickReaction} onMore={() => setOpenMessageMenu((current) => current === `${message.time}-${index}` ? null : `${message.time}-${index}`)} />
            {openMessageMenu === `${message.time}-${index}` && <NativeTextMessageMenu onClose={() => setOpenMessageMenu(null)} onPin={() => setPinCandidate({ message, id: `${index}` })} variant={message.kind === 'sticker' ? 'sticker' : message.kind === 'image' ? 'image' : message.kind === 'reacted' ? 'reacted' : 'text'} />}
            <Avatar initials={message.own ? 'S' : initials} online={message.own ? true : contactOnline} size="medium" />
            <div className="native-direct-message-copy"><div className="native-direct-message-meta"><strong>{message.author}</strong><span>{message.time}</span></div><p>{message.text}</p></div>
          </article>
        ))}
      </div>

      <NativeMessageComposer value={draft} onChange={setDraft} onSubmit={sendMessage} placeholder={`Conversar em @${contact}`} ariaLabel={`Mensagem para ${contact}`} />
      {pinCandidate && <NativePinMessageModal candidate={pinCandidate} onCancel={() => setPinCandidate(null)} onConfirm={() => { setPinnedMessageIds((current) => current.includes(pinCandidate.id) ? current : [...current, pinCandidate.id]); setPinCandidate(null) }} />}
      {unpinCandidate && <NativeUnpinMessageModal candidate={unpinCandidate} onCancel={() => setUnpinCandidate(null)} onConfirm={() => { setPinnedMessageIds((current) => current.filter((id) => id !== unpinCandidate.id)); setUnpinCandidate(null) }} />}
    </section>
  )
}

type ProfileTab = 'Atividade' | 'Amigos mútuos' | 'Servidores mútuos'
type ProfileStatus = 'Disponível' | 'Ausente' | 'Não perturbar' | 'Invisível'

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

function DirectProfileModal({ contact, onClose, onOpenConversation, initialTab = 'Atividade' }: { contact: string; onClose: () => void; onOpenConversation: (contact: string) => void; initialTab?: ProfileTab }) {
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
            <div className="native-profile-identity-header" aria-hidden="true" />
            <div className="native-profile-avatar"><Avatar initials={initials} online={contactOnline} size="large" /></div>
            <div className="native-profile-identity-copy">
              <h2>{contact}</h2>
              <p>@{contact.toLowerCase().replaceAll(' ', '')} · son of the king</p>
              <div className="native-profile-badges"><span><Gamepad2 size={14} /></span><span><Sparkles size={14} /></span><span><MessageCircle size={14} /></span><span><Star size={14} /></span></div>
              <div className="native-profile-actions"><button type="button" className="native-profile-message" onClick={() => onOpenConversation(contact)}><MessageCircle size={15} />Mensagem</button><button type="button" aria-label="Adicionar amigo"><UserPlus size={16} /></button><button type="button" aria-label="Mais opções"><MoreVertical size={17} /></button></div>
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
              {tab === 'Amigos mútuos' && <section><div className="native-profile-mutual-list">{profileMutualFriends.map((friend) => <button type="button" className="native-profile-mutual-row" key={friend.name} onClick={() => onOpenConversation(friend.name)}><Avatar initials={friend.initials} online={friend.online} size="medium" /><div><strong>{friend.name}</strong>{friend.detail && <span>{friend.detail}</span>}</div></button>)}</div></section>}
              {tab === 'Servidores mútuos' && <section><h3>Servidores que vocês têm em comum</h3><div className="native-profile-server-list">{profileMutualServers.map((server) => <div className="native-profile-server-row" key={server.name}><span className="native-profile-server-icon">{server.initials}</span><div><strong>{server.name}</strong>{server.detail && <span>{server.detail}</span>}</div></div>)}</div></section>}
            </div>
          </main>
        </div>
      </section>
    </div>,
    document.body,
  )
}

function NativeServerCreateModal({ onClose, onCreate, onMoreOptions }: { onClose: () => void; onCreate: (name: string) => void; onMoreOptions: () => void }) {
  const [name, setName] = useState('Servidor de MEGAN')

  return <div className="native-server-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="native-server-modal" role="dialog" aria-modal="true" aria-labelledby="native-server-modal-title" onMouseDown={(event) => event.stopPropagation()}>
      <button type="button" className="native-server-modal-close" onClick={onClose} aria-label="Fechar criação de servidor"><X size={19} /></button>
      <h2 id="native-server-modal-title">Personalize o seu servidor</h2>
      <p className="native-server-modal-description">Deixe seu novo servidor com a sua cara dando um nome e um ícone a ele. Se quiser, é possível mudar depois.</p>
      <button type="button" className="native-server-upload" aria-label="Enviar ícone do servidor"><Upload size={21} /><span>Enviar</span><b>+</b></button>
      <label className="native-server-name-field"><span>Nome do servidor <b>*</b></span><input value={name} onChange={(event) => setName(event.target.value)} autoFocus /></label>
      <p className="native-server-modal-helper">Ao criar um servidor, você concorda com as <a href="#community-guidelines" onClick={(event) => event.preventDefault()}>diretrizes da comunidade</a> do Discord.</p>
      <div className="native-server-modal-footer"><button type="button" className="native-server-import" onClick={onMoreOptions}>Mais Opções</button><button type="button" className="native-server-create" disabled={!name.trim()} onClick={() => onCreate(name.trim())}>Criar</button></div>
    </section>
  </div>
}

function NativeServerJoinModal({ mode, onClose, onBack, onOpenTemplate, onJoin }: { mode: 'join' | 'template'; onClose: () => void; onBack: () => void; onOpenTemplate: () => void; onJoin: (link: string) => void }) {
  const [inviteLink, setInviteLink] = useState('')
  const isTemplate = mode === 'template'

  return <div className="native-server-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className={`native-server-modal native-server-join-modal${isTemplate ? ' native-server-template-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="native-server-join-title" onMouseDown={(event) => event.stopPropagation()}>
      <button type="button" className="native-server-modal-close" onClick={onClose} aria-label="Fechar entrada no servidor"><X size={19} /></button>
      <h2 id="native-server-join-title">{isTemplate ? 'Importar um modelo de servidor' : 'Entrar em um servidor'}</h2>
      <p className="native-server-modal-description">{isTemplate ? 'Insira um link de modelo abaixo para criar um novo servidor' : 'Insira um convite abaixo para entrar em um servidor existente'}</p>
      <label className="native-server-name-field"><span>{isTemplate ? 'Link do modelo' : 'Link de convite'} <b>*</b></span><input value={inviteLink} onChange={(event) => setInviteLink(event.target.value)} placeholder={isTemplate ? 'https://discord.new/...' : 'https://discord.gg/hTkZmak'} autoFocus /></label>
      {!isTemplate && <button type="button" className="native-server-discovery" onClick={onOpenTemplate}><span><Compass size={20} /></span><div><strong>Importar um modelo de servidor</strong><small>Ao clicar aqui, você poderá importar um modelo<br />e criar um servidor personalizado.</small></div><ChevronRight size={22} /></button>}
      <div className="native-server-modal-footer native-server-join-footer"><button type="button" className="native-server-import native-server-back" onClick={onBack}>Voltar</button><button type="button" className="native-server-create" disabled={!inviteLink.trim()} onClick={() => onJoin(inviteLink.trim())}>{isTemplate ? 'Criar servidor' : 'Entrar no servidor'}</button></div>
    </section>
  </div>
}

function NativeServerBoostView({ serverName, onClose }: { serverName: string; onClose: () => void }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const levels = [
    { title: 'Nível 1', boosts: '2 impulsos', items: ['100 espaços de emoji', '24 espaços de efeitos sonoros', 'Ícone animado do servidor', 'Melhor qualidade de áudio'] },
    { title: 'Nível 2', boosts: '7 impulsos', items: ['Transmissões em HD', 'Envio de arquivos de 50MB', 'Ícones de cargos personalizados', 'Faixa do servidor'] },
    { title: 'Nível 3', boosts: '14 impulsos', items: ['Link personalizado de convite do servidor', 'Envio de arquivos de 100 MB', 'Áudio de maior qualidade', 'Faixa do servidor animada'] },
  ]
  const comparison = [
    ['Espaços de emoji', '50', '100', '150', '250'], ['Espaços de figurinhas', '5', '15', '30', '60'], ['Espaços de efeitos sonoros', '8', '24', '36', '48'], ['Qualidade da transmissão', '720p e 30fps', '720p e 60fps', '1440p e 60fps', '1440p e 60fps'], ['Qualidade de áudio', '96kbps', '128kbps', '256kbps', '384kbps'], ['Limite de tamanho dos envios', '10MB', '10MB', '50MB', '100MB'], ['Assentos no palco de vídeo', '50', '50', '150', '300'], ['Ícone animado do servidor', '×', '✓', '✓', '✓'], ['Plano de fundo do convite do servidor', '×', '✓', '✓', '✓'], ['Faixa do servidor', '×', '×', 'Estática', 'Com animação'], ['Ícones de cargos personalizados', '×', '×', '✓', '✓'], ['Link de convite personalizado', '×', '×', '×', '✓'],
  ]
  const faq = [
    ['O que é um impulso de servidor?', 'Impulsos permitem que você apoie seus servidores favoritos desbloqueando vantagens para todo mundo neles. Quanto mais impulsos um servidor tiver, mais vantagens épicas podem ser desbloqueadas. Veja o gráfico acima para mais detalhes.'],
    ['Como eu impulsiono um servidor?', 'Você pode impulsionar este servidor diretamente desta página. Se quiser impulsionar um servidor diferente, vai encontrar instruções passo a passo na nossa Central de ajuda.'],
    ['Posso impulsionar um servidor várias vezes?', 'Sim, você pode impulsionar um servidor quantas vezes quiser. Quanto mais impulsos um servidor tiver, melhores serão as vantagens desbloqueadas.'],
    ['Posso continuar impulsionando um servidor depois que ele chegar ao nível 3?', 'Com certeza! Impulsos de servidor são uma ótima maneira de apoiar seus servidores favoritos. Quando você impulsiona um servidor, você será reconhecido(a) por um ícone de lista de membros especial, um cargo de impulsionador(a) e um emblema de perfil.'],
    ['O que são “vantagens adicionais” e como diferem dos níveis?', 'Vantagens adicionais são novos recursos que você pode desbloquear diretamente com impulsos, à parte do nível de impulso do seu servidor. Atualmente, há duas disponíveis: Estilos de Cargos Aprimorados e Tags de Servidores. Diferente dos níveis tradicionais de servidores, essas vantagens podem ser desbloqueadas individualmente sem atingir limites específicos de nível.'],
    ['Quanto custam as novas vantagens adicionais?', 'Estilos de cargos aprimorados e tags de servidores melhorados custam 3 impulsos cada. Se você quiser ambas as vantagens, precisará de 6 impulsos no total.'],
    ['As vantagens adicionais estão substituindo o sistema atual de nível dos servidores?', 'Não, isso complementa o sistema de nível existente. Todas as vantagens atuais do nível do servidor permanecem exatamente as mesmas. Este novo sistema simplesmente oferece outras maneiras de usar seus impulsos para obter vantagens desejadas sem afetar a progressão de nível do seu servidor.'],
    ['As vantagens adicionais usam impulsos separados do nível do meu servidor?', 'Sim, os impulsos usados para vantagens adicionais são dedicados especificamente a essas vantagens e não contam para a progressão de nível dos seus servidores. Você precisará de impulsos separados para cada uma.'],
    ['As vantagens adicionais são uma compra única, ou precisam de impulsos contínuos?', 'Cada vantagem adicional requer uma alocação contínua de seus impulsos necessários para permanecer ativa, bem como os níveis. Se o seu servidor ficar abaixo do número necessário de impulsos, a vantagem será desativada até que os impulsos necessários sejam realocados.'],
  ]
  return <main className="native-server-boost-view" aria-label="Impulso de servidor">
    <button type="button" className="native-server-boost-close" onClick={onClose} aria-label="Fechar"><X size={20} /></button>
    <div className="native-server-boost-hero"><div className="native-server-boost-server-icon">SdM</div><strong>Servidor de {serverName.replace(/^Servidor de /, '')}</strong><span><Gem size={14} /> Nenhum impulso</span><h1>IMPULSIONE ESTE SERVIDOR E<br />DESBLOQUEIE VANTAGENS<br />PARA TODO MUNDO</h1><div className="native-server-boost-actions"><button type="button" onClick={() => {}}><Gem size={16} /> Impulsionar este servidor</button><button type="button"><Gift size={16} /> Presentear Nitro</button></div><div className="native-server-boost-video"><div><Gem size={50} /><Play size={34} fill="currentColor" /></div></div></div>
    <section className="native-server-boost-levels">{levels.map((level, index) => <article key={level.title} className="native-server-boost-level"><div className={`native-server-boost-level-icon level-${index + 1}`}><Gem size={21} /></div><div className="native-server-boost-progress" /><h2>{level.title}</h2><b><Gem size={13} /> {level.boosts}</b>{level.items.map((item) => <p key={item}><Sparkles size={15} />{item}</p>)}<small>...e muito mais!</small></article>)}</section>
    <section className="native-server-boost-extra"><h2>Impulsione este servidor com vantagens adicionais</h2><p>Desbloqueie estas vantagens individualmente — não é necessário um nível de impulso. <a href="#saiba-mais" onClick={(event) => event.preventDefault()}>Saiba mais</a></p><div><article><WandSparkles size={42} /><h3>Estilos de cargo aprimorados</h3><span>Faça alguns cargos se destacarem com gradientes animados e vibrantes.</span><b><Gem size={13} /> 3 impulsos</b></article><article><BadgeCheck size={42} /><h3>Tag do servidor</h3><span>Deixe seus membros representarem o servidor em qualquer lugar no Discord.</span><b><Gem size={13} /> 3 impulsos</b></article></div></section>
    <section className="native-server-boost-comparison"><h2>Suba o nível desse servidor com as melhores vantagens</h2><div className="native-server-boost-table"><div className="table-row table-head"><strong>Vantagens</strong><strong>Sem impulsos<small>Nenhum impulso</small></strong><strong>Nível 1<small>2 impulsos</small></strong><strong>Nível 2<small>7 impulsos</small></strong><strong>Nível 3<small>14 impulsos</small></strong></div>{comparison.map((row) => <div className="table-row" key={row[0]}>{row.map((cell, index) => index === 0 ? <span key={cell}>{cell}</span> : <b key={`${row[0]}-${cell}-${index}`}>{cell}</b>)}</div>)}</div></section>
    <section className="native-server-boost-faq"><h2>Dê um impulso na sua comunidade e seja reconhecido(a)</h2><div className="native-server-boost-perks">{['Mostre seu apoio com um ícone na lista de membros', 'Desbloqueie uma nova insígnia de perfil que evolui com o tempo', 'Receba um cargo exclusivo de impulsionador(a)', 'Mostre apoio à sua comunidade'].map((item) => <article key={item}><Gem size={32} /><span>{item}</span></article>)}</div><h2>Perguntas frequentes sobre impulsos</h2>{faq.map(([question, answer], index) => <div className={`native-server-boost-faq-item${openFaq === index ? ' is-open' : ''}`} key={question}><button type="button" onClick={() => setOpenFaq((current) => current === index ? null : index)}><span>{question}</span>{openFaq === index ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</button>{openFaq === index && <p>{answer}</p>}</div>)}</section>
  </main>
}

function NativeServerInviteModal({ serverName, onClose }: { serverName: string; onClose: () => void }) {
  const [search, setSearch] = useState('')
  const [copied, setCopied] = useState(false)
  const invitees = [
    { name: '!Mxrcos', handle: 'mxrcos_.', initials: 'M', online: true }, { name: 'Jack', handle: 'jackzin1065', initials: 'JA', online: true }, { name: 'BH', handle: 'bh', initials: 'BH', online: false },
    { name: '!Lu Hazzard †', handle: 'lu_balavic_.', initials: 'LH', online: true }, { name: 'lovely', handle: 'afkmor', initials: 'L', online: false }, { name: 'Igor', handle: 'igorkenzo_', initials: 'I', online: false },
    { name: 'Rizzo', handle: 'rizzo', initials: 'R', online: true }, { name: 'Peninha', handle: 'peninhaz7.', initials: 'P', online: false }, { name: 'abreu', handle: '1abr', initials: 'A', online: true },
  ].filter((friend) => `${friend.name} ${friend.handle}`.toLowerCase().includes(search.toLowerCase().trim()))
  const inviteLink = 'https://discord.gg/5nxJZSGH2'
  const copyInvite = async () => { try { await navigator.clipboard.writeText(inviteLink); setCopied(true); window.setTimeout(() => setCopied(false), 1600) } catch { setCopied(false) } }
  return <div className="native-server-invite-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="native-server-invite-modal" role="dialog" aria-modal="true" aria-labelledby="native-server-invite-title" onMouseDown={(event) => event.stopPropagation()}>
      <button type="button" className="native-server-invite-close" onClick={onClose} aria-label="Fechar convite"><X size={21} /></button>
      <h2 id="native-server-invite-title">Convidar amigos para {serverName}</h2>
      <p>Os destinatários chegarão em <strong># geral</strong></p>
      <label className="native-server-invite-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar amigos" aria-label="Buscar amigos" autoFocus /></label>
      <div className="native-server-invite-list">{invitees.map((friend) => <div className="native-server-invite-row" key={friend.handle}><Avatar initials={friend.initials} online={friend.online} size="medium" /><div><strong>{friend.name}</strong><span>{friend.handle}</span></div><button type="button" onClick={() => {}}>Convidar</button></div>)}</div>
      <div className="native-server-invite-footer"><strong>Ou, envie um convite do servidor a um amigo</strong><div className="native-server-invite-link"><input value={inviteLink} readOnly aria-label="Link de convite" /><button type="button" onClick={() => void copyInvite()}>{copied ? 'Copiado' : 'Copiar'}</button></div><small>Seu link de convite expira em 30 dias. <a href="#editar-convite" onClick={(event) => event.preventDefault()}>Editar link de convite.</a></small></div>
    </section>
  </div>
}

function NativeServerCreateChannelModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, type: 'text' | 'voice' | 'forum', privateChannel: boolean) => void }) {
  const [type, setType] = useState<'text' | 'voice' | 'forum'>('text')
  const [name, setName] = useState('')
  const [privateChannel, setPrivateChannel] = useState(false)
  const options = [{ value: 'text' as const, label: 'Texto', description: 'Envie mensagens, imagens, GIFs, emojis, opiniões e piadas', icon: HashIcon }, { value: 'voice' as const, label: 'Voz', description: 'Passe tempo com a turma com voz, vídeo e compartilhamento de tela.', icon: Volume2 }, { value: 'forum' as const, label: 'Fórum', description: 'Crie um espaço para discussões organizadas', icon: MessageCircle }]
  return <div className="native-server-invite-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="native-server-create-channel-modal" role="dialog" aria-modal="true" aria-labelledby="native-create-channel-title" onMouseDown={(event) => event.stopPropagation()}>
      <button type="button" className="native-server-invite-close" onClick={onClose} aria-label="Fechar criação de canal"><X size={21} /></button>
      <h2 id="native-create-channel-title">Criar canal</h2>
      <strong className="native-server-create-channel-label">Tipo de canal</strong>
      <div className="native-server-channel-types">{options.map((option) => { const Icon = option.icon; return <button type="button" key={option.value} className={type === option.value ? 'is-selected' : ''} onClick={() => setType(option.value)}><i /><Icon size={17} /><span><b>{option.label}</b><small>{option.description}</small></span></button> })}</div>
      <label className="native-server-create-channel-name"><strong>Nome do canal</strong><div><span>{type === 'text' ? '#' : type === 'voice' ? '◖' : '◉'}</span><input value={name} onChange={(event) => setName(event.target.value)} placeholder="novo-canal" autoFocus /></div></label>
      <button type="button" className="native-server-private-toggle" onClick={() => setPrivateChannel((value) => !value)}><span><b><ShieldCheck size={15} /> Canal privado</b><small>Somente membros e cargos selecionados poderão visualizar esse canal.</small></span><i className={privateChannel ? 'is-on' : ''}><em /></i></button>
      <div className="native-server-create-channel-footer"><button type="button" onClick={onClose}>Cancelar</button><button type="button" disabled={!name.trim()} onClick={() => onCreate(name.trim(), type, privateChannel)}>Criar canal</button></div>
    </section>
  </div>
}

function NativeServerCreateCategoryModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, privateCategory: boolean) => void }) {
  const [name, setName] = useState('')
  const [privateCategory, setPrivateCategory] = useState(false)
  return <div className="native-server-invite-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="native-server-create-category-modal" role="dialog" aria-modal="true" aria-labelledby="native-create-category-title" onMouseDown={(event) => event.stopPropagation()}>
      <button type="button" className="native-server-invite-close" onClick={onClose} aria-label="Fechar criação de categoria"><X size={21} /></button>
      <h2 id="native-create-category-title">Criar categoria</h2>
      <label className="native-server-create-channel-name"><strong>Nome da categoria</strong><div><input value={name} onChange={(event) => setName(event.target.value)} placeholder="Nova Categoria" autoFocus /></div></label>
      <button type="button" className="native-server-private-toggle native-server-category-private" onClick={() => setPrivateCategory((value) => !value)}><span><b><ShieldCheck size={15} /> Categoria privada</b><small>Ao tornar uma categoria privada, somente membros e cargos selecionados poderão visualizar essa categoria. Canais vinculados a esta categoria seguirão esta configuração automaticamente.</small></span><i className={privateCategory ? 'is-on' : ''}><em /></i></button>
      <div className="native-server-create-channel-footer"><button type="button" onClick={onClose}>Cancelar</button><button type="button" disabled={!name.trim()} onClick={() => onCreate(name.trim(), privateCategory)}>Criar categoria</button></div>
    </section>
  </div>
}

function NativeServerCreateEventModal({ onClose, onCreate }: { onClose: () => void; onCreate: () => void }) {
  const [step, setStep] = useState(1)
  const [locationType, setLocationType] = useState<'voice' | 'place'>('voice')
  const [location, setLocation] = useState('')
  const [subject, setSubject] = useState('')
  const [date, setDate] = useState('2026-12-09')
  const [time, setTime] = useState('20:00')
  const [frequency, setFrequency] = useState('Não se repete')
  const [description, setDescription] = useState('')
  const canAdvance = step === 1 ? locationType === 'voice' || location.trim().length > 0 : subject.trim().length > 0
  const next = () => { if (step < 3) setStep((current) => current + 1); else onCreate() }
  return <div className="native-server-invite-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="native-server-create-event-modal" role="dialog" aria-modal="true" aria-labelledby="native-create-event-title" onMouseDown={(event) => event.stopPropagation()}>
      <div className="native-server-event-steps">{['Localização', 'Informações do evento', 'Revisar'].map((label, index) => <div className={step === index + 1 ? 'is-active' : step > index + 1 ? 'is-done' : ''} key={label}><i /><span>{label}</span></div>)}</div>
      {step === 1 && <><h2 id="native-create-event-title">Onde é seu evento?</h2><p>Para ninguém ficar perdido e saber onde ir.</p><div className="native-server-event-options"><button type="button" className={locationType === 'voice' ? 'is-selected' : ''} onClick={() => setLocationType('voice')}><i /><Volume2 size={17} /><span><b>Canal de voz</b><small>Encontrem-se com voz, vídeo, compartilhamento de tela e pelo Transmitir.</small></span></button><button type="button" className={locationType === 'place' ? 'is-selected' : ''} onClick={() => setLocationType('place')}><i /><MapPin size={17} /><span><b>Em outro lugar</b><small>Canal de texto, link externo, ou local em pessoa.</small></span></button></div>{locationType === 'voice' ? <label className="native-server-event-field"><strong>Selecione um canal <em>*</em></strong><select value={location || 'Geral'} onChange={(event) => setLocation(event.target.value)}><option>Geral</option><option>Sala principal</option></select></label> : <label className="native-server-event-field"><strong>Insira uma localização <em>*</em></strong><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Coloque a localização, um link ou algo assim." /></label>}</>}
      {step === 2 && <><h2>Sobre o que é o seu evento?</h2><p>Preencha os detalhes do seu evento.</p><label className="native-server-event-field"><strong>Assunto do evento <em>*</em></strong><input value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="Sobre o que é o seu evento?" autoFocus /></label><div className="native-server-event-two-fields"><label className="native-server-event-field"><strong>Data de início <em>*</em></strong><input type="date" value={date} onChange={(event) => setDate(event.target.value)} /></label><label className="native-server-event-field"><strong>Hora de início <em>*</em></strong><select value={time} onChange={(event) => setTime(event.target.value)}>{['19:00', '19:15', '19:30', '19:45', '20:00'].map((value) => <option key={value}>{value}</option>)}</select></label></div><label className="native-server-event-field"><strong>Frequência do evento <em>*</em></strong><select value={frequency} onChange={(event) => setFrequency(event.target.value)}>{['Não se repete', 'Semanalmente', 'Quinzenalmente', 'Mensalmente', 'Anualmente', 'Diariamente'].map((value) => <option key={value}>{value}</option>)}</select></label><label className="native-server-event-field"><strong>Descrição</strong><textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Conte às pessoas um pouco mais sobre o seu evento. Você pode usar markdown, novas linhas e links, se desejar." /></label><button type="button" className="native-server-event-upload"><Upload size={15} /> Enviar imagem de apresentação</button></>}
      {step === 3 && <><h2>Revise seu evento</h2><p>Confira as informações antes de criar.</p><div className="native-server-event-review"><div><CalendarPlus size={17} /><strong>{subject || 'Meu evento'}</strong></div><span>{date} às {time}</span><span>{locationType === 'voice' ? `Canal de voz — ${location || 'Geral'}` : location}</span>{description && <p>{description}</p>}</div><h3>Aqui está uma prévia do seu evento.</h3><p>Este evento começará automaticamente quando chegar a hora.</p></>}
      <div className="native-server-create-event-footer"><button type="button" onClick={step === 1 ? onClose : () => setStep((current) => current - 1)}>{step === 1 ? 'Cancelar' : 'Voltar'}</button>{step > 1 && <button type="button" className="is-secondary" onClick={onClose}>Cancelar</button>}<button type="button" disabled={!canAdvance} onClick={next}>{step === 3 ? 'Criar evento' : 'Próximo'}</button></div>
    </section>
  </div>
}

function NativeServerNotificationModal({ serverName, onClose }: { serverName: string; onClose: () => void }) {
  const [serverMuted, setServerMuted] = useState(false)
  const [level, setLevel] = useState('Todas as mensagens')
  const [alerts, setAlerts] = useState({ app: true, push: true, everyone: false, roles: false, highlights: false, events: false, mobile: true })
  const [channelPickerOpen, setChannelPickerOpen] = useState(false)
  const toggle = (key: keyof typeof alerts) => setAlerts((current) => ({ ...current, [key]: !current[key] }))
  return <div className="native-server-invite-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="native-server-notification-modal" role="dialog" aria-modal="true" aria-labelledby="native-notification-title" onMouseDown={(event) => event.stopPropagation()}>
      <header><h2 id="native-notification-title">Config. de notificação</h2><button type="button" onClick={onClose} aria-label="Fechar"><X size={21} /></button></header>
      <div className="native-server-notification-scroll"><div className="native-server-notification-section"><NativeNotificationToggle title={`Silenciar ${serverName}`} description="Silenciar um servidor evita que indicadores de leitura e notificações apareçam, exceto se você for mencionado(a)." value={serverMuted} onChange={() => setServerMuted((value) => !value)} /></div><div className="native-server-notification-section"><h3>Configurações de notificação do servidor</h3>{['Todas as mensagens', 'Apenas @menções', 'Nada'].map((option) => <button type="button" className="native-server-notification-radio" key={option} onClick={() => setLevel(option)}><i className={level === option ? 'is-selected' : ''} />{option}</button>)}</div><div className="native-server-notification-section"><h3>Alertas de Atividade da Comunidade</h3><p>Receba notificações de DM ou atividade de entrada que exceda os números habituais do seu servidor.</p><NativeNotificationToggle title="Alertas no app" description="Uma barra global que aparece no topo do Discord durante o uso, independentemente de qual canal ou servidor você estiver no momento." value={alerts.app} onChange={() => toggle('app')} /><NativeNotificationToggle title="Notificações push" description="Envia para seu dispositivo móvel ou sua área de trabalho quando você não está usando o Discord." value={alerts.push} onChange={() => toggle('push')} /></div><div className="native-server-notification-section">{[['everyone', 'Silenciar @everyone e @here'], ['roles', 'Silenciar todas as @menções de cargos'], ['highlights', 'Desativar Destaques'], ['events', 'Silenciar novos eventos']].map(([key, title]) => <NativeNotificationToggle key={key} title={title} value={alerts[key as keyof typeof alerts]} onChange={() => toggle(key as keyof typeof alerts)} />)}<NativeNotificationToggle title="Notificar em dispositivos móveis" value={alerts.mobile} onChange={() => toggle('mobile')} /><h3>Selecione um canal ou categoria...</h3><p>Adicione um canal para substituir as configurações de notificação padrão.</p><button type="button" className="native-server-notification-picker" onClick={() => setChannelPickerOpen((value) => !value)}>Selecione um canal ou categoria...<ChevronDown size={16} /></button>{channelPickerOpen && <div className="native-server-notification-picker-menu"><strong>📁 Canais de Texto</strong><button type="button" onClick={() => setChannelPickerOpen(false)}># geral <small>Canais de Texto</small></button><strong>📁 Canais de Voz</strong><button type="button" onClick={() => setChannelPickerOpen(false)}>◖ Sala principal</button></div>}<div className="native-server-notification-table"><strong>Canal ou categoria</strong><span>Todos</span><span>Menções</span><span>Nada</span><span>Silenciar</span><p>Adicione um canal para substituir as configurações de notificação padrão</p></div></div></div>
      <footer><button type="button" onClick={onClose}>Pronto</button></footer>
    </section>
  </div>
}

function NativeServerPrivacyModal({ serverName, onClose }: { serverName: string; onClose: () => void }) {
  const [settings, setSettings] = useState({ directMessages: true, requests: true, activity: true, participation: true })
  const toggle = (key: keyof typeof settings) => setSettings((current) => ({ ...current, [key]: !current[key] }))
  return <div className="native-server-invite-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="native-server-notification-modal native-server-privacy-modal" role="dialog" aria-modal="true" aria-labelledby="native-privacy-title" onMouseDown={(event) => event.stopPropagation()}>
      <header><h2 id="native-privacy-title">Privacidade — {serverName}</h2><button type="button" onClick={onClose} aria-label="Fechar"><X size={21} /></button></header>
      <div className="native-server-notification-scroll"><div className="native-server-notification-section"><NativeNotificationToggle title="Mensagens Diretas" description="Permitir DMs de outros membros deste servidor" value={settings.directMessages} onChange={() => toggle('directMessages')} /><NativeNotificationToggle title="Solicitações de mensagens" description={<>Filtrar mensagens de membros do servidor que você talvez não conheça. <a href="#saiba-mais">Saiba mais</a></>} value={settings.requests} onChange={() => toggle('requests')} /><NativeNotificationToggle title="Compartilhar minha atividade" description="Compartilhar informações de atividades de jogos e aplicativos conectados que uso, incluindo quando e como interajo." value={settings.activity} onChange={() => toggle('activity')} /><NativeNotificationToggle title="Participar de atividades" description={<>Permite que usuários entrem na sua atividade neste servidor. <a href="#saiba-mais">Saiba mais</a></>} value={settings.participation} onChange={() => toggle('participation')} /><p className="native-server-privacy-note">Saiba mais sobre as medidas de segurança aprimoradas nos Servidores da Comunidade <a href="#aqui">aqui</a>.</p></div></div>
      <footer><button type="button" onClick={onClose}>Pronto</button></footer>
    </section>
  </div>
}

function NativeNotificationToggle({ title, description, value, onChange }: { title: string; description?: React.ReactNode; value: boolean; onChange: () => void }) {
  return <div className="native-server-notification-toggle"><span><strong>{title}</strong>{description && <small>{description}</small>}</span><button type="button" className={value ? 'is-on' : ''} onClick={onChange} aria-pressed={value}><i /></button></div>
}

function formatVoiceDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return [hours, minutes, seconds].map((value) => String(value).padStart(2, '0')).join(':')
}

function NativeVoiceCallView({ channel, serverName, participants, speakingParticipants, voiceElapsed, voiceQuality, voiceMuted, voiceDeafened, onToggleMute, onToggleDeafen, onLeave, onOpenMember }: { channel: string; serverName: string; participants: Array<{ name: string; initials: string; tag?: string }>; speakingParticipants: Record<string, boolean>; voiceElapsed: number; voiceQuality: 1 | 2 | 3; voiceMuted: boolean; voiceDeafened: boolean; onToggleMute: () => void; onToggleDeafen: () => void; onLeave: () => void; onOpenMember: (name: string) => void }) {
  return <section className="native-call-view" aria-label={`Chamada em ${channel}`}>
    <header className="native-call-view-header">
      <div className="native-call-view-heading"><strong><Volume2 size={18} />{channel}</strong><span>{serverName}</span></div>
      <div className="native-call-view-meta"><span className="native-user-call-header-signal" aria-label="Qualidade da conexão">{[1, 2, 3].map((level) => <i key={level} className={level <= voiceQuality ? 'is-active' : ''} />)}</span><time>{formatVoiceDuration(voiceElapsed)}</time></div>
    </header>
    <div className="native-call-grid">{participants.map((participant) => <button type="button" className={`native-call-card${speakingParticipants[participant.name] ? ' is-speaking' : ''}`} key={participant.name} onClick={() => onOpenMember(participant.name)}><span className="native-call-avatar"><Avatar initials={participant.initials} online size="large" /></span><strong>{participant.name}</strong>{participant.tag && <small>{participant.tag}</small>}</button>)}</div>
    <footer className="native-call-controls"><button type="button" className={voiceMuted ? 'is-muted' : ''} aria-label={voiceMuted ? 'Ativar microfone' : 'Silenciar microfone'} aria-pressed={voiceMuted} onClick={onToggleMute}><Mic size={19} /></button><button type="button" className={voiceDeafened ? 'is-muted' : ''} aria-label={voiceDeafened ? 'Ativar fone' : 'Desativar fone'} aria-pressed={voiceDeafened} onClick={onToggleDeafen}><Headphones size={19} /></button><button type="button" aria-label="Compartilhar tela"><MonitorUp size={19} /></button><button type="button" className="is-leave" aria-label="Sair da chamada" onClick={onLeave}><PhoneOff size={19} /></button></footer>
  </section>
}

function NativeServerMemberProfile({ member, onClose }: { member: { name: string; initials: string; status: string }; onClose: () => void }) {
  const username = member.name.toLowerCase().replace(/[^a-z0-9]+/g, '')
  const profileRef = useRef<HTMLElement | null>(null)
  useEffect(() => {
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return
      const target = event.target instanceof Element ? event.target : null
      if (!profileRef.current?.contains(event.target) && !target?.closest('.native-server-member')) onClose()
    }
    document.addEventListener('pointerdown', closeOnOutsideClick, true)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick, true)
  }, [onClose])

  return <section ref={profileRef} className="native-profile-custom-profile native-server-member-profile" role="dialog" aria-label={`Perfil de ${member.name}`}>
    <div className="native-profile-custom-cover"><Sparkles size={42} /><button type="button" aria-label="Fechar perfil do membro" onClick={onClose}><X size={16} /></button></div>
    <div className="native-profile-custom-identity">
      <div className="native-profile-custom-avatar"><Avatar initials={member.initials} online={member.name !== 'Sublime'} status={member.name === 'Sublime' ? member.status as ProfileStatus : undefined} size="large" /></div>
      <strong>{member.name}</strong>
      <span>@{username}</span>
      <div className="native-profile-custom-badges"><span><Game2 size={14} /></span><span><Sparkles size={14} /></span><span><MessageCircle size={14} /></span><span><Star size={14} /></span><b>+2</b></div>
      <div className="native-profile-custom-actions"><button type="button"><MessageCircle size={15} /> Mensagem</button><button type="button" aria-label="Mais opções"><MoreHorizontal size={16} /></button></div>
      <div className="native-profile-custom-details"><strong>Bio</strong><em>Escreva uma breve introdução</em><strong>Membro desde</strong><span>1 de dezembro de 2026</span><strong>Conexões</strong><span><Link2 size={14} /> Nenhuma conexão adicionada</span><strong>Nota <small>(visível apenas para você)</small></strong><em>Clique para adicionar uma nota</em></div>
    </div>
  </section>
}

function NativeServerWorkspace({ serverName, membersVisible, profileStatus, onProfileStatusChange, settingsOpen, onOpenSettings, onCloseSettings, onToggleMembers, onOpenBoost, onOpenInvite, onOpenCreateChannel, onOpenCreateCategory, onOpenCreateEvent, onOpenNotifications, onOpenPrivacy }: { serverName: string; membersVisible: boolean; profileStatus: ProfileStatus; onProfileStatusChange: (status: ProfileStatus) => void; settingsOpen: boolean; onOpenSettings: () => void; onCloseSettings: () => void; onToggleMembers: () => void; onOpenBoost: () => void; onOpenInvite: () => void; onOpenCreateChannel: () => void; onOpenCreateCategory: () => void; onOpenCreateEvent: () => void; onOpenNotifications: () => void; onOpenPrivacy: () => void }) {
  const [channel, setChannel] = useState('geral')
  const [draft, setDraft] = useState('')
  const [serverMenuOpen, setServerMenuOpen] = useState(false)
  const serverMenuRef = useRef<HTMLDivElement | null>(null)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [profileCustomizationServer, setProfileCustomizationServer] = useState<string | null>(null)
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null)
  const [messages, setMessages] = useState([
    { author: 'Sublime', initials: 'S', text: `Bem-vindo ao ${serverName}!`, time: 'Hoje às 15:04', own: true },
    { author: 'MEGAN', initials: 'M', text: 'Este é o começo do servidor.', time: 'Hoje às 15:05' },
  ])
  const [emojiUsage, setEmojiUsage] = useState<Record<string, number>>({})
  const [openMessageMenu, setOpenMessageMenu] = useState<string | null>(null)
  const [pinnedOpen, setPinnedOpen] = useState(false)
  const [pinnedMessageIds, setPinnedMessageIds] = useState<string[]>([])
  const [pinCandidate, setPinCandidate] = useState<NativePinCandidate | null>(null)
  const [unpinCandidate, setUnpinCandidate] = useState<NativePinnedItem | null>(null)
  const [highlightedMessageId, setHighlightedMessageId] = useState<string | null>(null)
  const highlightTimerRef = useRef<number | null>(null)
  const [activeVoiceChannel, setActiveVoiceChannel] = useState<string | null>(null)
  const [voiceStartedAt, setVoiceStartedAt] = useState<number | null>(null)
  const [voiceElapsed, setVoiceElapsed] = useState(0)
  const [voiceQuality, setVoiceQuality] = useState<1 | 2 | 3>(3)
  const [voiceMuted, setVoiceMuted] = useState(false)
  const [voiceDeafened, setVoiceDeafened] = useState(false)
  const [speakingParticipants, setSpeakingParticipants] = useState<Record<string, boolean>>({})
  const [selectedMember, setSelectedMember] = useState<string | null>(null)
  const quickEmojis = useMemo(() => {
    const frequent = Object.entries(emojiUsage).sort(([, first], [, second]) => second - first).map(([emoji]) => emoji)
    return [...frequent, ...nativeQuickReactionDefaults.filter((emoji) => !frequent.includes(emoji))].slice(0, 3)
  }, [emojiUsage])
  const useQuickReaction = (emoji: string) => setEmojiUsage((current) => ({ ...current, [emoji]: (current[emoji] ?? 0) + 1 }))
  const pinnedItems = pinnedMessageIds.flatMap((id) => { const message = messages[Number(id)]; return message ? [{ message, id }] : [] })
  const jumpToMessage = (id: string) => {
    setPinnedOpen(false)
    setHighlightedMessageId(id)
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current)
    window.requestAnimationFrame(() => document.getElementById(`native-message-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
    highlightTimerRef.current = window.setTimeout(() => setHighlightedMessageId(null), 2000)
  }
  useEffect(() => {
    if (!serverMenuOpen) return
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!serverMenuRef.current?.contains(event.target as Node)) setServerMenuOpen(false)
    }
    document.addEventListener('mousedown', closeOnOutsideClick)
    return () => document.removeEventListener('mousedown', closeOnOutsideClick)
  }, [serverMenuOpen])
  useEffect(() => {
    if (!voiceStartedAt) {
      setVoiceElapsed(0)
      return
    }
    const updateElapsed = () => setVoiceElapsed(Math.floor((Date.now() - voiceStartedAt) / 1000))
    updateElapsed()
    const timer = window.setInterval(updateElapsed, 1000)
    return () => window.clearInterval(timer)
  }, [voiceStartedAt])
  const members = [
    { name: 'Sublime', initials: 'S', status: profileStatus },
    { name: 'MEGAN', initials: 'MG', status: 'Online' },
    { name: 'JACK', initials: 'JA', status: 'Disponível' },
    { name: 'PAQUISTÃO PKRL', initials: 'PK', status: 'Jogando' },
  ]
  const voiceParticipants = [
    { name: 'Sublime', initials: 'S' },
    { name: 'BH', initials: 'BH', tag: '🔥 ABI' },
    { name: 'JACK ROSSI', initials: 'JR' },
    { name: 'MEGAN', initials: 'MG', tag: '🌺 ÓDIO' },
  ]
  const selectedVoiceParticipant = selectedMember ? voiceParticipants.find((participant) => participant.name === selectedMember) : undefined
  const selectedProfileMember = selectedMember ? members.find((member) => member.name === selectedMember) ?? (selectedVoiceParticipant ? { name: selectedVoiceParticipant.name, initials: selectedVoiceParticipant.initials, status: selectedVoiceParticipant.name === 'Sublime' ? profileStatus : 'Em voz' } : null) : null
  const openMemberProfile = (memberName: string) => {
    if (!members.some((member) => member.name === memberName) && !voiceParticipants.some((participant) => participant.name === memberName)) return
    setSelectedMember((current) => current === memberName ? null : memberName)
    if (!membersVisible) onToggleMembers()
  }
  const enterVoice = (voiceChannel: string) => {
    if (activeVoiceChannel === voiceChannel) {
      setActiveVoiceChannel(null)
      setVoiceStartedAt(null)
      setSpeakingParticipants({})
      return
    }
    setChannel(voiceChannel)
    setActiveVoiceChannel(voiceChannel)
    setVoiceStartedAt(Date.now())
    setVoiceQuality(3)
    setVoiceMuted(false)
    setVoiceDeafened(false)
    setSpeakingParticipants({})
  }
  const selectTextChannel = (textChannel: string) => {
    setChannel(textChannel)
    setActiveVoiceChannel(null)
    setVoiceStartedAt(null)
    setSpeakingParticipants({})
  }

  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setMessages((current) => [...current, { author: 'Sublime', initials: 'S', text, time: 'Agora', own: true }])
    setDraft('')
  }

  return <>
    <aside className="native-sidebar native-server-sidebar">
      <header className="native-server-sidebar-header"><strong>{serverName}</strong><button type="button" aria-label="Abrir opções do servidor" aria-expanded={serverMenuOpen} onMouseDown={(event) => event.stopPropagation()} onClick={() => setServerMenuOpen((open) => !open)}>{serverMenuOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}</button></header>
      {serverMenuOpen && <div ref={serverMenuRef} className="native-server-menu" role="menu">
        {[
          { label: 'Impulso de servidor', icon: Gem, action: onOpenBoost },
          { label: 'Convidar para o servidor', icon: UserPlus, divider: true, action: onOpenInvite },
          { label: 'Config. do servidor', icon: Settings },
          { label: 'Criar canal', icon: Plus, action: onOpenCreateChannel },
          { label: 'Criar categoria', icon: FilePlus2, action: onOpenCreateCategory },
          { label: 'Criar evento', icon: CalendarPlus, action: onOpenCreateEvent },
          { label: 'Diretório de Apps', icon: Puzzle, divider: true },
          { label: 'Config. de notificação', icon: Bell, action: onOpenNotifications },
          { label: 'Config. de privacidade', icon: ShieldCheck, divider: true, action: onOpenPrivacy },
          { label: 'Editar perfil por servidor', icon: Pencil, action: () => { setProfileCustomizationServer(serverName); setProfileMenuOpen(true) } },
          { label: 'Ocultar canais silen...', icon: EyeOff, toggle: true, divider: true },
          { label: 'Copiar informações...', icon: Circle, arrow: true },
        ].map(({ label, icon: Icon, divider, toggle, arrow, action }) => <button type="button" role="menuitem" className={`native-server-menu-item${divider ? ' has-divider' : ''}`} key={label} onClick={() => { setServerMenuOpen(false); action?.() }}><Icon size={17} /><span>{label}</span>{toggle && <i className="native-server-menu-toggle" />}{arrow && <ChevronRight size={16} />}</button>)}
      </div>}
      <div className="native-server-channel-list">
        <div className="native-server-channel-heading"><span>CANAIS DE TEXTO</span><button type="button" aria-label="Adicionar canal de texto" onClick={onOpenCreateChannel}><Plus size={15} /></button></div>
        {['geral'].map((item) => <button type="button" key={item} className={`native-server-channel${channel === item ? ' is-active' : ''}`} onClick={() => selectTextChannel(item)}><span>#</span>{item}</button>)}
        <div className="native-server-channel-heading"><span>CANAIS DE VOZ</span><button type="button" aria-label="Adicionar canal de voz" onClick={onOpenCreateChannel}><Plus size={15} /></button></div>
        {['Sala principal'].map((item) => <div className="native-server-voice-group" key={item}><button type="button" className={`native-server-channel${activeVoiceChannel === item ? ' is-voice-active' : ''}`} aria-pressed={activeVoiceChannel === item} onClick={() => enterVoice(item)}><Volume2 size={15} /><span className="native-server-channel-label">{item}</span>{activeVoiceChannel === item && <time className="native-server-voice-timer">{formatVoiceDuration(voiceElapsed)}</time>}</button>{activeVoiceChannel === item && <><div className="native-server-voice-call-status"><span>Em chamada</span><button type="button" onClick={() => enterVoice(item)}>Sair</button></div><div className="native-server-voice-members" aria-label={`Integrantes em ${item}`}>{voiceParticipants.map((participant) => <button type="button" className={`native-server-voice-member${speakingParticipants[participant.name] ? ' is-speaking' : ''}${selectedMember === participant.name ? ' is-profile-open' : ''}`} key={participant.name} onClick={() => openMemberProfile(participant.name)} title={`Abrir perfil de ${participant.name}`}><span className="native-server-voice-avatar"><Avatar initials={participant.initials} online size="small" /></span><span>{participant.name}</span>{participant.tag && <small>{participant.tag}</small>}</button>)}</div></>}</div>)}
      </div>
      {activeVoiceChannel && <section className="native-user-call-status" aria-label="Status da chamada"><div className="native-user-call-heading"><div><span className="native-user-call-header-signal" aria-hidden="true">{[1, 2, 3].map((level) => <i key={level} className={level <= voiceQuality ? 'is-active' : ''} />)}</span><strong>Voz conectada</strong></div><div className="native-user-call-heading-actions"><button type="button" aria-label="Ativar ou desativar som"><Volume2 size={15} /></button><button type="button" aria-label="Sair da chamada" onClick={() => enterVoice(activeVoiceChannel)}><PhoneOff size={15} /></button></div></div><div className="native-user-call-channel"><span><Volume2 size={13} />{activeVoiceChannel} - {serverName}</span><time>{formatVoiceDuration(voiceElapsed)}</time></div><div className="native-user-call-actions" aria-label="Ações da chamada"><button type="button" aria-label="Vídeo"><Video size={17} /></button><button type="button" aria-label="Compartilhar tela"><MonitorUp size={17} /></button><button type="button" aria-label="Atividades"><Gamepad2 size={17} /></button><button type="button" aria-label="Efeitos"><WandSparkles size={17} /></button></div></section>}
      <div className={`native-user-dock${activeVoiceChannel ? ' is-in-call' : ''}`}>
        <button ref={profileTriggerRef} type="button" className="native-user-profile-trigger" aria-expanded={profileMenuOpen} aria-haspopup="menu" onClick={() => { setProfileCustomizationServer(null); setProfileMenuOpen((open) => !open) }}>
          <Avatar initials="S" status={profileStatus} size="medium" />
          <div className="native-user-copy"><strong>SUBLIME</strong><span>{profileStatus}</span></div>
        </button>
        <div className="native-user-actions">{activeVoiceChannel ? <><button className={`native-dock-action${voiceMuted ? ' is-muted' : ''}`} aria-label={voiceMuted ? 'Ativar microfone' : 'Silenciar microfone'} aria-pressed={voiceMuted} onClick={() => setVoiceMuted((muted) => !muted)}><Mic size={17} /></button><button className={`native-dock-action${voiceDeafened ? ' is-muted' : ''}`} aria-label={voiceDeafened ? 'Ativar fone' : 'Desativar fone'} aria-pressed={voiceDeafened} onClick={() => setVoiceDeafened((deafened) => !deafened)}><Headphones size={17} /></button></> : null}<button className={`native-dock-action${settingsOpen ? ' is-active' : ''}`} aria-label="Configurações" onClick={() => { setProfileMenuOpen(false); onOpenSettings() }}><Settings size={18} /></button></div>
      </div>
      {profileMenuOpen && <NativeUserProfileMenu triggerRef={profileTriggerRef} initialServer={profileCustomizationServer} profileStatus={profileStatus} onProfileStatusChange={onProfileStatusChange} onClose={() => { setProfileMenuOpen(false); setProfileCustomizationServer(null) }} />}
    </aside>
    <main className="native-main native-server-main">
      {settingsOpen ? <SettingsPanel profile={nativeSettingsProfile} backupAccountId={null} backupAuthUser={null} appearance={{ region: 'Nenhuma' }} onClose={onCloseSettings} onEditProfile={onCloseSettings} onNameChange={async () => false} onLogout={onCloseSettings} onDeleteAccount={async () => false} onNotice={() => {}} /> : activeVoiceChannel ? <NativeVoiceCallView channel={activeVoiceChannel} serverName={serverName} participants={voiceParticipants} speakingParticipants={speakingParticipants} voiceElapsed={voiceElapsed} voiceQuality={voiceQuality} voiceMuted={voiceMuted} voiceDeafened={voiceDeafened} onToggleMute={() => setVoiceMuted((muted) => !muted)} onToggleDeafen={() => setVoiceDeafened((deafened) => !deafened)} onLeave={() => enterVoice(activeVoiceChannel)} onOpenMember={openMemberProfile} /> : <>
      <header className="native-server-chat-header"><div className="native-server-channel-title"><strong><span>#</span> {channel}</strong></div><div className="native-server-chat-actions"><IconButton label="Marcar como lida" icon={CheckCircle2} /><IconButton label="Silenciar servidor" icon={Bell} /><IconButton label="Mensagens fixadas" icon={Pin} active={pinnedOpen} onClick={() => setPinnedOpen((open) => !open)} /><IconButton label={membersVisible ? 'Ocultar membros' : 'Mostrar membros'} icon={UsersRound} active={membersVisible} onClick={onToggleMembers} /><label className="native-server-chat-search"><input placeholder={`Buscar ${serverName}`} aria-label={`Buscar em ${serverName}`} /><Search size={17} /></label></div></header>
      {pinnedOpen && <NativePinnedMessagesPanel items={pinnedItems} onClose={() => setPinnedOpen(false)} onJump={jumpToMessage} onRequestUnpin={setUnpinCandidate} emptyText={<>Este canal não tem<br />mensagens fixadas... ainda.</>} />}
      <div className="native-server-messages"><div className="native-server-welcome"><span>#</span><h1>Bem-vindo ao #{channel}!</h1><p>Este é o início deste canal.</p></div>{messages.length > 0 && <NativeMessageDateDivider date="1 de dezembro de 2026" />}{messages.map((message, index) => { const messageId = `${message.time}-${index}`; return <article id={`native-message-${index}`} className={`native-server-message${openMessageMenu === messageId ? ' has-message-menu' : ''}${highlightedMessageId === `${index}` ? ' is-highlighted' : ''}`} key={messageId}><NativeMessageActions quickEmojis={quickEmojis} onReact={useQuickReaction} onMore={() => setOpenMessageMenu((current) => current === messageId ? null : messageId)} />{openMessageMenu === messageId && <NativeTextMessageMenu onClose={() => setOpenMessageMenu(null)} onPin={() => setPinCandidate({ message, id: `${index}` })} />}<Avatar initials={message.initials} online size="medium" onClick={() => openMemberProfile(message.author)} ariaLabel={`Abrir perfil de ${message.author}`} /><div><div className="native-server-message-meta"><button type="button" className="native-server-message-profile-name" onClick={() => openMemberProfile(message.author)}>{message.author}</button><span>{message.time}</span></div><p>{message.text}</p></div></article>})}</div>
      <NativeMessageComposer value={draft} onChange={setDraft} onSubmit={sendMessage} placeholder={`Conversar em #${channel}`} ariaLabel={`Mensagem em ${channel}`} />
      </>}
      {pinCandidate && <NativePinMessageModal candidate={pinCandidate} onCancel={() => setPinCandidate(null)} onConfirm={() => { setPinnedMessageIds((current) => current.includes(pinCandidate.id) ? current : [...current, pinCandidate.id]); setPinCandidate(null) }} />}
      {unpinCandidate && <NativeUnpinMessageModal candidate={unpinCandidate} onCancel={() => setUnpinCandidate(null)} onConfirm={() => { setPinnedMessageIds((current) => current.filter((id) => id !== unpinCandidate.id)); setUnpinCandidate(null) }} />}
    </main>
    {membersVisible && <aside className="native-active-panel native-server-members"><div className="native-server-members-header" aria-hidden="true" />{selectedProfileMember && <NativeServerMemberProfile member={selectedProfileMember} onClose={() => setSelectedMember(null)} />}<div className="native-server-member-list">{members.map((member) => <button type="button" className={`native-server-member${selectedMember === member.name ? ' is-selected' : ''}`} aria-pressed={selectedMember === member.name} key={member.name} onClick={() => openMemberProfile(member.name)}><Avatar initials={member.initials} online={member.name !== 'Sublime'} status={member.name === 'Sublime' ? profileStatus : undefined} size="small" /><div><strong>{member.name}</strong><span>{member.status}</span></div></button>)}</div></aside>}
  </>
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

const Game2 = Gamepad2

function NativeProfileCustomizationModal({ onClose, initialServer, profileStatus }: { onClose: () => void; initialServer?: string | null; profileStatus: ProfileStatus }) {
  const [tab, setTab] = useState('Mural')
  const [collapsed, setCollapsed] = useState(false)
  const [serverPickerOpen, setServerPickerOpen] = useState(false)
  const [selectedServer, setSelectedServer] = useState(initialServer || 'Perfil principal')
  const servers = [...new Set([...(initialServer ? [initialServer] : []), 'Perfil principal', 'Servidor de MEGAN', 'Servidor de Teste', 'Servidor de Amigos'])]
  const controlGroups = [
    { title: 'Placa de identificação', content: <div className="native-profile-custom-id-card"><Avatar initials="S" status={profileStatus} size="small" /><span /></div> },
    { title: 'Avatar e decorações', content: <div className="native-profile-custom-swatches"><button type="button"><Avatar initials="S" status={profileStatus} size="large" /></button><button type="button" className="native-profile-decoration-card"><Avatar initials="S" size="large" /><Gem size={13} /></button></div> },
    { title: 'Estilo do nome exibido', content: <button type="button" className="native-profile-custom-name-preview"><Sparkles size={15} /> SUBLIME</button> },
    { title: 'Tema e faixa', content: <div className="native-profile-custom-swatches"><button type="button"><Palette size={21} /></button><button type="button"><ImageIcon size={21} /></button></div> },
    { title: 'Efeitos de perfil e molduras', content: <div className="native-profile-custom-swatches"><button type="button"><Sparkles size={20} /></button><button type="button"><ShieldCheck size={20} /></button></div> },
  ]
  return <div className="native-profile-custom-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className={`native-profile-custom-modal${collapsed ? ' is-sidebar-collapsed' : ''} is-profile-status-${profileStatus === 'Ausente' ? 'idle' : profileStatus === 'Não perturbar' ? 'dnd' : profileStatus === 'Invisível' ? 'invisible' : 'online'}`} role="dialog" aria-modal="true" aria-label="Personalização do perfil" onMouseDown={(event) => event.stopPropagation()}>
      <aside className="native-profile-custom-sidebar"><div className="native-profile-custom-sidebar-actions"><button type="button" className="native-profile-custom-account" onClick={() => setServerPickerOpen((open) => !open)}>{selectedServer} <ChevronDown size={16} /></button><button type="button" className="native-profile-custom-collapse" onClick={() => setCollapsed((open) => !open)} aria-label={collapsed ? 'Mostrar menu de editar perfil' : 'Recolher menu de editar perfil'}>{collapsed ? <ChevronRight size={17} /> : <ChevronRight size={17} />}</button></div>{serverPickerOpen && <div className="native-profile-custom-server-list">{servers.map((server) => <button type="button" key={server} className={selectedServer === server ? 'is-active' : ''} onClick={() => { setSelectedServer(server); setServerPickerOpen(false) }}><Circle size={12} />{server}</button>)}</div>}{controlGroups.map((group) => <div className="native-profile-custom-control" key={group.title}><strong>{group.title}</strong>{group.content}</div>)}</aside>
      <main className="native-profile-custom-main">{collapsed && <button type="button" className="native-profile-custom-expand" onClick={() => setCollapsed(false)} aria-label="Mostrar menu de editar perfil"><ChevronRight size={17} /></button>}<button type="button" className="native-profile-custom-close" onClick={onClose} aria-label="Fechar"><X size={19} /></button><div className="native-profile-custom-content"><section className="native-profile-custom-profile"><div className="native-profile-custom-cover"><Sparkles size={42} /></div><div className="native-profile-custom-identity"><div className="native-profile-custom-avatar"><Avatar initials="S" online size="large" /></div><strong>SUBLIME</strong><span>@sublime</span><small><UserRound size={13} /> Perfil principal</small><div className="native-profile-custom-badges"><span><Game2 size={14} /></span><span><Sparkles size={14} /></span><span><MessageCircle size={14} /></span><span><Star size={14} /></span><b>+2</b></div><div className="native-profile-custom-actions"><button type="button"><MessageCircle size={15} /> Mensagem</button><button type="button" aria-label="Editar nome"><Pencil size={16} /></button><button type="button" aria-label="Mais opções"><MoreHorizontal size={16} /></button></div><div className="native-profile-custom-details"><strong>Bio</strong><em>Escreva uma breve introdução</em><strong>Membro desde</strong><span>1 de dezembro de 2026</span><strong>Conexões</strong><span><Link2 size={14} /> Nenhuma conexão adicionada</span><button type="button"><Plus size={14} /> Adicionar conexão</button><strong>Nota <small>(visível apenas para você)</small></strong><em>Clique para adicionar uma nota</em></div></div></section><section className="native-profile-custom-widgets"><nav className="native-profile-custom-tabs">{['Mural', 'Atividade', 'Lista de desejos'].map((item) => <button type="button" key={item} className={tab === item ? 'is-active' : ''} onClick={() => setTab(item)}>{item}</button>)}</nav><div className="native-profile-custom-widget"><h3>Seus Widgets</h3><button type="button"><Plus size={15} /> Adicionar widget</button><p>Escolha o que aparece no seu perfil público.</p></div><div className="native-profile-custom-widget native-profile-custom-widget--suggestions"><div><h3>Sugestões para você</h3><button type="button" aria-label="Fechar sugestões"><X size={15} /></button></div><div className="native-profile-custom-suggestion"><span><Game2 size={22} /></span><strong>Jogo favorito</strong><button type="button"><Plus size={14} /></button></div><div className="native-profile-custom-suggestion"><span><Star size={22} /></span><strong>Jogos que eu gosto</strong><button type="button"><Plus size={14} /></button></div></div><div className="native-profile-custom-widget native-profile-custom-widget--large"><h3>Jogos em rotação</h3><p>Adicione até 5 jogos para mostrar suas atividades.</p><button type="button"><Plus size={18} /></button></div></section></div></main>
    </section>
  </div>
}

function NativeUserProfileMenu({ onClose, triggerRef, initialServer = null, profileStatus, onProfileStatusChange }: { onClose: () => void; triggerRef: { current: HTMLButtonElement | null }; initialServer?: string | null; profileStatus: ProfileStatus; onProfileStatusChange: (status: ProfileStatus) => void }) {
  const menuRef = useRef<HTMLDivElement | null>(null)
  const [statusMenuOpen, setStatusMenuOpen] = useState(false)
  const [accountMenuOpen, setAccountMenuOpen] = useState(false)
  const [customizationOpen, setCustomizationOpen] = useState(Boolean(initialServer))

  useEffect(() => {
    if (initialServer) setCustomizationOpen(true)
  }, [initialServer])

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
    { label: profileStatus, icon: Circle, divider: true },
    { label: 'Insígnias', icon: BadgeCheck },
    { label: 'Clipes', icon: Video, trailing: 'chevron' },
    { label: 'Mudar de conta', icon: UsersRound, trailing: 'chevron' },
  ]
  const menuGroups = [menuItems.slice(0, 4), menuItems.slice(4)]

  return (
    <div ref={menuRef} className="native-user-profile-menu" role="menu" aria-label="Menu do perfil">
      <div className="native-user-profile-menu-banner" />
      <div className="native-user-profile-menu-profile">
        <div className="native-user-profile-menu-avatar"><Avatar initials="S" status={profileStatus} size="large" /></div>
        <div className="native-user-profile-menu-head"><strong>SUBLIME</strong><span>@sublime</span></div>
        <div className="native-user-profile-menu-badges" aria-label="Insígnias do perfil"><span><Gamepad2 size={13} /></span><span><Sparkles size={13} /></span><span><MessageCircle size={13} /></span><span><Star size={13} /></span><b>+2</b></div>
      </div>
      <button type="button" className="native-user-profile-collection" onClick={onClose}><Gamepad2 size={16} /><span>Coleção de jogos</span><ChevronRight size={16} /></button>
      {menuGroups.map((group, groupIndex) => <div className="native-user-profile-menu-list" key={`group-${groupIndex}`}>
        {group.map(({ label, icon: Icon, trailing, divider }) => label === profileStatus ? <div className={`native-profile-status-anchor${divider ? ' has-divider' : ''}`} key={label} onMouseEnter={() => setStatusMenuOpen(true)} onMouseLeave={() => setStatusMenuOpen(false)}>
          <button type="button" role="menuitem" onClick={(event) => event.stopPropagation()}><Icon size={16} /><span>{label}</span><ChevronRight size={16} /></button>
          {statusMenuOpen && <div className="native-profile-status-menu" role="menu" aria-label="Status de presença" onMouseEnter={() => setStatusMenuOpen(true)} onMouseLeave={() => setStatusMenuOpen(false)}>
            <button type="button" role="menuitem" onClick={() => { onProfileStatusChange('Disponível'); onClose() }}><i className="native-profile-status-icon is-online" />Disponível</button>
            <button type="button" role="menuitem" onClick={() => { onProfileStatusChange('Ausente'); onClose() }}><i className="native-profile-status-icon is-idle">◔</i>Ausente<ChevronRight size={16} /></button>
            <button type="button" role="menuitem" onClick={() => { onProfileStatusChange('Não perturbar'); onClose() }}><i className="native-profile-status-icon is-dnd">−</i><span><strong>Não perturbar</strong><small>Você não receberá notificações na área de trabalho</small></span><ChevronRight size={16} /></button>
            <button type="button" role="menuitem" onClick={() => { onProfileStatusChange('Invisível'); onClose() }}><i className="native-profile-status-icon is-invisible" /><span><strong>Invisível</strong><small>Você vai aparecer Off-line</small></span><ChevronRight size={16} /></button>
            <div className="native-profile-status-divider" />
            <button type="button" role="menuitem" onClick={onClose}><Bell size={17} /><span><strong>Modo Foco (BETA)</strong><small>Desativa notificações da área de trabalho e sons de mensagem.</small></span><ChevronRight size={16} /></button>
          </div>}
        </div> : label === 'Mudar de conta' ? <div className="native-profile-account-anchor" key={label} onMouseEnter={() => setAccountMenuOpen(true)} onMouseLeave={() => setAccountMenuOpen(false)}><button type="button" role="menuitem" onClick={(event) => event.stopPropagation()}><Icon size={16} /><span>{label}</span><ChevronRight size={16} /></button>{accountMenuOpen && <div className="native-profile-account-menu" role="menu" aria-label="Contas conectadas" onMouseEnter={() => setAccountMenuOpen(true)} onMouseLeave={() => setAccountMenuOpen(false)}><button type="button" role="menuitem" onClick={onClose}><Avatar initials="M" size="small" /><span><strong>meganpjl</strong><small>Conta conectada</small></span><CheckCircle2 size={16} /></button><button type="button" role="menuitem" onClick={() => {}}><span>Gerenciar contas</span><ChevronRight size={15} /></button></div>}</div> : <button type="button" key={label} role="menuitem" onClick={label === 'Editar perfil' ? () => setCustomizationOpen(true) : onClose}><Icon size={16} /><span>{label}</span>{trailing === '!' && <b aria-label="Status invisível">!</b>}{trailing === 'chevron' && <ChevronRight size={16} />}</button>)}
      </div>)}
      {customizationOpen && <NativeProfileCustomizationModal initialServer={initialServer} profileStatus={profileStatus} onClose={() => setCustomizationOpen(false)} />}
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
  const [servers, setServers] = useState(nativeServers)
  const [activeServer, setActiveServer] = useState(nativeServers[0].label)
  const [createdServerName, setCreatedServerName] = useState<string | null>(null)
  const [membersVisible, setMembersVisible] = useState(true)
  const [activeMenu, setActiveMenu] = useState('Amigos')
  const [filter, setFilter] = useState('Todos')
  const [query, setQuery] = useState('')
  const [selectedFriend, setSelectedFriend] = useState<string | null>(null)
  const [activeDm, setActiveDm] = useState<string | null>(null)
  const [directProfileOpen, setDirectProfileOpen] = useState(true)
  const [directPinnedOpen, setDirectPinnedOpen] = useState(false)
  const [directMessageOrder, setDirectMessageOrder] = useState(directMessages)
  const [showAddFriend, setShowAddFriend] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const [profileStatus, setProfileStatus] = useState<ProfileStatus>('Disponível')
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null)
  const [profileModalContact, setProfileModalContact] = useState<string | null>(null)
  const [profileModalTab, setProfileModalTab] = useState<ProfileTab>('Atividade')
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [serverModal, setServerModal] = useState<'create' | 'join' | 'template' | null>(null)
  const [serverBoostOpen, setServerBoostOpen] = useState(false)
  const [serverInviteOpen, setServerInviteOpen] = useState(false)
  const [serverChannelModalOpen, setServerChannelModalOpen] = useState(false)
  const [serverCategoryModalOpen, setServerCategoryModalOpen] = useState(false)
  const [serverEventModalOpen, setServerEventModalOpen] = useState(false)
  const [serverNotificationModalOpen, setServerNotificationModalOpen] = useState(false)
  const [serverPrivacyModalOpen, setServerPrivacyModalOpen] = useState(false)

  const createServer = (name: string) => {
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'SV'
    const server = { label: name, initials, tone: 'violet' as const }
    setServers((current) => [server, ...current.filter((item) => item.label !== name)])
    setActiveServer(name)
    setCreatedServerName(name)
    setServerBoostOpen(false)
    setMembersVisible(true)
    setServerModal(null)
  }

  const joinServer = (link: string) => {
    const inviteName = link.split('/').filter(Boolean).pop() || 'Servidor convidado'
    const name = `Servidor ${inviteName}`
    const server = { label: name, initials: 'SV', tone: 'violet' as const }
    setServers((current) => [server, ...current.filter((item) => item.label !== name)])
    setActiveServer(name)
    setCreatedServerName(name)
    setServerBoostOpen(false)
    setMembersVisible(true)
    setServerModal(null)
  }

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
    setDirectMessageOrder((current) => current.includes(name) ? current : [name, ...current])
    setActiveDm(name)
    setActiveMenu('Amigos')
    setShowAddFriend(false)
    setProfileModalContact(null)
    setSettingsOpen(false)
    setDirectProfileOpen(true)
    setDirectPinnedOpen(false)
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
      <div className={`native-shell${activeMenu === 'Página do Nitro' ? ' native-shell--nitro' : ''}${settingsOpen ? ' native-shell--settings' : ''}${createdServerName && activeServer === createdServerName ? ' native-shell--server' : ''}${createdServerName && activeServer === createdServerName && !membersVisible ? ' native-shell--server-members-hidden' : ''}${activeDm && !directProfileOpen ? ' native-shell--direct-profile-hidden' : ''}`}>
      <aside className="native-server-rail" aria-label="Navegação principal">
        <button type="button" className="native-rail-logo" aria-label="Voltar para mensagens diretas" onClick={() => { setActiveServer(nativeServers[0].label); setActiveMenu('Amigos'); setActiveDm(null); setShowAddFriend(false); setSettingsOpen(false) }}>P</button>
        <div className="native-rail-separator" />
        <div className="native-server-list" aria-label="Servidores">
          {servers.map((server) => <button type="button" key={server.label} className={`native-server-button is-${server.tone}`} aria-label={server.label} title={server.label} onClick={() => setActiveServer(server.label)}>{server.initials}</button>)}
        </div>
        <div className="native-rail-separator" />
        <IconButton label="Adicionar servidor" icon={Plus} onClick={() => setServerModal('create')} />
        <IconButton label="Explorar servidores" icon={Compass} />
        <div className="native-rail-spacer" />
      </aside>

      {createdServerName && activeServer === createdServerName ? serverBoostOpen ? <NativeServerBoostView serverName={createdServerName} onClose={() => setServerBoostOpen(false)} /> : <NativeServerWorkspace serverName={createdServerName} membersVisible={membersVisible} profileStatus={profileStatus} onProfileStatusChange={setProfileStatus} settingsOpen={settingsOpen} onOpenSettings={() => { setProfileMenuOpen(false); setSettingsOpen(true); setActiveDm(null); setProfileModalContact(null); setShowAddFriend(false) }} onCloseSettings={() => setSettingsOpen(false)} onToggleMembers={() => setMembersVisible((visible) => !visible)} onOpenBoost={() => setServerBoostOpen(true)} onOpenInvite={() => setServerInviteOpen(true)} onOpenCreateChannel={() => setServerChannelModalOpen(true)} onOpenCreateCategory={() => setServerCategoryModalOpen(true)} onOpenCreateEvent={() => setServerEventModalOpen(true)} onOpenNotifications={() => setServerNotificationModalOpen(true)} onOpenPrivacy={() => setServerPrivacyModalOpen(true)} /> : <>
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
            <Avatar initials="S" status={profileStatus} size="medium" />
            <div className="native-user-copy"><strong>SUBLIME</strong><span>{profileStatus}</span></div>
          </button>
          <div className="native-user-actions">
            <button className="native-dock-action" aria-label="Configurações de áudio"><ChevronDown size={16} /></button>
            <button className={`native-dock-action${settingsOpen ? ' is-active' : ''}`} aria-label="Configurações" onClick={() => { setProfileMenuOpen(false); setSettingsOpen(true); setActiveDm(null); setProfileModalContact(null); setShowAddFriend(false) }}><Settings size={18} /></button>
          </div>
        </div>
        {profileMenuOpen && <NativeUserProfileMenu triggerRef={profileTriggerRef} profileStatus={profileStatus} onProfileStatusChange={setProfileStatus} onClose={() => setProfileMenuOpen(false)} />}
      </aside>

      <main className={`native-main${activeMenu === 'Página do Nitro' ? ' native-main--nitro' : ''}${settingsOpen ? ' native-main--settings' : ''}`}>
        {settingsOpen ? <SettingsPanel profile={nativeSettingsProfile} backupAccountId={null} backupAuthUser={null} appearance={{ region: 'Nenhuma' }} onClose={() => setSettingsOpen(false)} onEditProfile={() => setSettingsOpen(false)} onNameChange={async () => false} onLogout={() => setSettingsOpen(false)} onDeleteAccount={async () => false} onNotice={() => {}} /> : activeMenu === 'Página do Nitro' ? <NitroView /> : activeDm ? <DirectMessageView contact={activeDm} onMessageSent={() => setDirectMessageOrder((current) => [activeDm, ...current.filter((item) => item !== activeDm)])} onTogglePinned={() => setDirectPinnedOpen((open) => !open)} onToggleProfile={() => setDirectProfileOpen((open) => !open)} profileOpen={directProfileOpen} pinnedOpen={directPinnedOpen} /> : showAddFriend ? <>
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

      {!settingsOpen && activeMenu !== 'Página do Nitro' && (activeDm && directProfileOpen ? <DirectProfilePanel contact={activeDm} onOpenFullProfile={(tab = 'Atividade') => { setProfileModalTab(tab); setProfileModalContact(activeDm) }} /> : !activeDm ? <aside className="native-active-panel">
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
      </aside> : null)}
      </>}
      </div>
      {profileModalContact && <DirectProfileModal contact={profileModalContact} initialTab={profileModalTab} onClose={() => setProfileModalContact(null)} onOpenConversation={openDirectMessage} />}
      {serverInviteOpen && createdServerName && <NativeServerInviteModal serverName={createdServerName} onClose={() => setServerInviteOpen(false)} />}
      {serverChannelModalOpen && <NativeServerCreateChannelModal onClose={() => setServerChannelModalOpen(false)} onCreate={() => setServerChannelModalOpen(false)} />}
      {serverCategoryModalOpen && <NativeServerCreateCategoryModal onClose={() => setServerCategoryModalOpen(false)} onCreate={() => setServerCategoryModalOpen(false)} />}
      {serverEventModalOpen && <NativeServerCreateEventModal onClose={() => setServerEventModalOpen(false)} onCreate={() => setServerEventModalOpen(false)} />}
      {serverNotificationModalOpen && createdServerName && <NativeServerNotificationModal serverName={createdServerName} onClose={() => setServerNotificationModalOpen(false)} />}
      {serverPrivacyModalOpen && createdServerName && <NativeServerPrivacyModal serverName={createdServerName} onClose={() => setServerPrivacyModalOpen(false)} />}
      {serverModal === 'create' && <NativeServerCreateModal onClose={() => setServerModal(null)} onMoreOptions={() => setServerModal('join')} onCreate={createServer} />}
      {serverModal === 'join' && <NativeServerJoinModal mode="join" onClose={() => setServerModal(null)} onBack={() => setServerModal('create')} onOpenTemplate={() => setServerModal('template')} onJoin={joinServer} />}
      {serverModal === 'template' && <NativeServerJoinModal mode="template" onClose={() => setServerModal(null)} onBack={() => setServerModal('join')} onOpenTemplate={() => setServerModal('template')} onJoin={joinServer} />}
    </div>
  )
}
