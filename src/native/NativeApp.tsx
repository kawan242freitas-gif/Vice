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
  Circle,
  Compass,
  Copy,
  CreditCard,
  FilePlus2,
  Flag,
  Gift,
  Gamepad2,
  Gem,
  Heart,
  Keyboard,
  Link2,
  LogOut,
  Download,
  CalendarPlus,
  ListChecks,
  LoaderCircle,
  Mic,
  MessageCircle,
  Puzzle,
  MoreVertical,
  Plus,
  Palette,
  Pencil,
  Phone,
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

type DirectMessage = { author: string; text: string; time: string; own?: boolean; kind?: 'text' | 'sticker' | 'image' | 'reacted' }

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

function NativeTextMessageMenu({ variant = 'text', onClose }: { variant?: 'text' | 'sticker' | 'image' | 'reacted'; onClose: () => void }) {
  const menuRef = useRef<HTMLDivElement>(null)
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number; maxHeight: number } | null>(null)
  const items = [
    { label: 'Adicionar reação', icon: Smile, arrow: true },
    ...(variant === 'reacted' ? [{ label: 'Ver reações', icon: Smile, divider: true }] : []),
    ...(variant === 'text' || variant === 'image' ? [{ label: 'Editar mensagem', icon: Pencil }] : []),
    { label: 'Responder', icon: Reply },
    { label: 'Encaminhar', icon: ArrowRight },
    ...(variant === 'text' ? [{ label: 'Copiar texto', icon: Copy, divider: true }] : []),
    ...(variant !== 'text' ? [{ label: 'Fixar mensagem', icon: Pin, divider: true }] : []),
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
    window.addEventListener('scroll', reposition, true)
    return () => { window.removeEventListener('resize', reposition); window.removeEventListener('scroll', reposition, true) }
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
    <div className="native-message-more-list">{items.map(({ label, icon: Icon, arrow, divider }) => <button type="button" role="menuitem" className={divider ? 'has-divider' : ''} key={label}><Icon size={16} /><span>{label}</span>{arrow && <ChevronRight size={15} />}</button>)}<button type="button" role="menuitem" className="is-danger has-divider">{variant === 'reacted' ? <Flag size={16} /> : <Trash2 size={16} />}<span>{variant === 'reacted' ? 'Denunciar mensagem' : 'Excluir mensagem'}</span></button><button type="button" role="menuitem" className="has-divider"><Copy size={16} /><span>Copiar ID da mensagem</span></button></div>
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

function DirectConversationActions() {
  return <div className="native-direct-actions native-global-direct-actions">
    <button aria-label="Iniciar chamada"><Phone size={18} /></button>
    <button aria-label="Iniciar vídeo"><Video size={18} /></button>
    <button aria-label="Fixar conversa"><Pin size={18} /></button>
    <button aria-label="Adicionar amigo"><UserPlus size={18} /></button>
    <button aria-label="Adicionar grupo"><UsersRound size={18} /></button>
    <label className="native-direct-search"><input placeholder="Buscar na conversa" aria-label="Buscar na conversa" /><Search size={17} /></label>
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

function DirectMessageView({ contact, onMessageSent }: { contact: string; onMessageSent?: () => void }) {
  const initials = contact.slice(0, 2).toUpperCase()
  const contactOnline = directContactOnline(contact)
  const [draft, setDraft] = useState('')
  const [emojiUsage, setEmojiUsage] = useState<Record<string, number>>({})
  const [openMessageMenu, setOpenMessageMenu] = useState<string | null>(null)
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
      </header>

      <div className="native-direct-messages">
        <div className="native-direct-welcome"><Avatar initials={initials} online={contactOnline} size="large" /><h1>{contact}</h1><p>Este é o começo da sua conversa direta.</p></div>
        {messages.length > 0 && <NativeMessageDateDivider date="1 de dezembro de 2026" />}
        {messages.map((message, index) => (
          <article className={`native-direct-message${message.own ? ' is-own' : ''}${openMessageMenu === `${message.time}-${index}` ? ' has-message-menu' : ''}`} key={`${message.time}-${index}`}>
            <NativeMessageActions quickEmojis={quickEmojis} onReact={useQuickReaction} onMore={() => setOpenMessageMenu((current) => current === `${message.time}-${index}` ? null : `${message.time}-${index}`)} />
            {openMessageMenu === `${message.time}-${index}` && <NativeTextMessageMenu onClose={() => setOpenMessageMenu(null)} variant={message.kind === 'sticker' ? 'sticker' : message.kind === 'image' ? 'image' : message.kind === 'reacted' ? 'reacted' : 'text'} />}
            <Avatar initials={message.own ? 'S' : initials} online={message.own ? true : contactOnline} size="medium" />
            <div className="native-direct-message-copy"><div className="native-direct-message-meta"><strong>{message.author}</strong><span>{message.time}</span></div><p>{message.text}</p></div>
          </article>
        ))}
      </div>

      <NativeMessageComposer value={draft} onChange={setDraft} onSubmit={sendMessage} placeholder={`Conversar em @${contact}`} ariaLabel={`Mensagem para ${contact}`} />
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

function NativeServerWorkspace({ serverName, membersVisible, onToggleMembers }: { serverName: string; membersVisible: boolean; onToggleMembers: () => void }) {
  const [channel, setChannel] = useState('geral')
  const [draft, setDraft] = useState('')
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null)
  const [messages, setMessages] = useState([
    { author: 'Sublime', initials: 'S', text: `Bem-vindo ao ${serverName}!`, time: 'Hoje às 15:04', own: true },
    { author: 'MEGAN', initials: 'M', text: 'Este é o começo do servidor.', time: 'Hoje às 15:05' },
  ])
  const [emojiUsage, setEmojiUsage] = useState<Record<string, number>>({})
  const [openMessageMenu, setOpenMessageMenu] = useState<string | null>(null)
  const quickEmojis = useMemo(() => {
    const frequent = Object.entries(emojiUsage).sort(([, first], [, second]) => second - first).map(([emoji]) => emoji)
    return [...frequent, ...nativeQuickReactionDefaults.filter((emoji) => !frequent.includes(emoji))].slice(0, 3)
  }, [emojiUsage])
  const useQuickReaction = (emoji: string) => setEmojiUsage((current) => ({ ...current, [emoji]: (current[emoji] ?? 0) + 1 }))
  const members = [
    { name: 'Sublime', initials: 'S', status: 'Invisível' },
    { name: 'MEGAN', initials: 'MG', status: 'Online' },
    { name: 'JACK', initials: 'JA', status: 'Disponível' },
    { name: 'PAQUISTÃO PKRL', initials: 'PK', status: 'Jogando' },
  ]

  const sendMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setMessages((current) => [...current, { author: 'Sublime', initials: 'S', text, time: 'Agora', own: true }])
    setDraft('')
  }

  return <>
    <aside className="native-sidebar native-server-sidebar">
      <header className="native-server-sidebar-header"><strong>{serverName}</strong><button type="button" aria-label="Abrir opções do servidor"><ChevronDown size={17} /></button></header>
      <div className="native-server-channel-list">
        <div className="native-server-channel-heading"><span>CANAIS DE TEXTO</span><button type="button" aria-label="Adicionar canal de texto"><Plus size={15} /></button></div>
        {['geral'].map((item) => <button type="button" key={item} className={`native-server-channel${channel === item ? ' is-active' : ''}`} onClick={() => setChannel(item)}><span>#</span>{item}</button>)}
        <div className="native-server-channel-heading"><span>CANAIS DE VOZ</span><button type="button" aria-label="Adicionar canal de voz"><Plus size={15} /></button></div>
        {['Sala principal'].map((item) => <button type="button" key={item} className="native-server-channel"><Volume2 size={15} />{item}</button>)}
      </div>
      <div className="native-user-dock">
        <button ref={profileTriggerRef} type="button" className="native-user-profile-trigger" aria-expanded={profileMenuOpen} aria-haspopup="menu" onClick={() => setProfileMenuOpen((open) => !open)}>
          <Avatar initials="S" online size="medium" />
          <div className="native-user-copy"><strong>SUBLIME</strong><span>Invisível</span></div>
        </button>
        <div className="native-user-actions"><button className="native-dock-action" aria-label="Configurações de áudio"><ChevronDown size={16} /></button><button className="native-dock-action" aria-label="Configurações"><Settings size={18} /></button></div>
      </div>
      {profileMenuOpen && <NativeUserProfileMenu triggerRef={profileTriggerRef} onClose={() => setProfileMenuOpen(false)} />}
    </aside>
    <main className="native-main native-server-main">
      <header className="native-server-chat-header"><div className="native-server-channel-title"><strong><span>#</span> {channel}</strong></div><div className="native-server-chat-actions"><IconButton label="Marcar como lida" icon={CheckCircle2} /><IconButton label="Silenciar servidor" icon={Bell} /><IconButton label="Fixar canal" icon={Pin} /><IconButton label={membersVisible ? 'Ocultar membros' : 'Mostrar membros'} icon={UsersRound} active={membersVisible} onClick={onToggleMembers} /><label className="native-server-chat-search"><input placeholder={`Buscar ${serverName}`} aria-label={`Buscar em ${serverName}`} /><Search size={17} /></label></div></header>
      <div className="native-server-messages"><div className="native-server-welcome"><span>#</span><h1>Bem-vindo ao #{channel}!</h1><p>Este é o início deste canal.</p></div>{messages.length > 0 && <NativeMessageDateDivider date="1 de dezembro de 2026" />}{messages.map((message, index) => { const messageId = `${message.time}-${index}`; return <article className={`native-server-message${openMessageMenu === messageId ? ' has-message-menu' : ''}`} key={messageId}><NativeMessageActions quickEmojis={quickEmojis} onReact={useQuickReaction} onMore={() => setOpenMessageMenu((current) => current === messageId ? null : messageId)} />{openMessageMenu === messageId && <NativeTextMessageMenu onClose={() => setOpenMessageMenu(null)} />}<Avatar initials={message.initials} online size="medium" /><div><div className="native-server-message-meta"><strong>{message.author}</strong><span>{message.time}</span></div><p>{message.text}</p></div></article>})}</div>
      <NativeMessageComposer value={draft} onChange={setDraft} onSubmit={sendMessage} placeholder={`Conversar em #${channel}`} ariaLabel={`Mensagem em ${channel}`} />
    </main>
    {membersVisible && <aside className="native-active-panel native-server-members"><div className="native-server-members-header" aria-hidden="true" /><div className="native-server-member-list">{members.map((member) => <div className="native-server-member" key={member.name}><Avatar initials={member.initials} online size="small" /><div><strong>{member.name}</strong><span>{member.status}</span></div></div>)}</div></aside>}
  </>
}

function DirectProfilePanel({ contact, onOpenFullProfile }: { contact: string; onOpenFullProfile: (tab?: ProfileTab) => void }) {
  const initials = contact.slice(0, 2).toUpperCase()
  const contactOnline = directContactOnline(contact)
  return (
    <aside className="native-dm-profile-panel">
      <DirectConversationActions />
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
  const [statusMenuOpen, setStatusMenuOpen] = useState(false)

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
  const menuGroups = [menuItems.slice(0, 5), menuItems.slice(5)]

  return (
    <div ref={menuRef} className="native-user-profile-menu" role="menu" aria-label="Menu do perfil">
      <div className="native-user-profile-menu-banner" />
      <div className="native-user-profile-menu-profile">
        <div className="native-user-profile-menu-avatar"><Avatar initials="S" online size="large" /></div>
        <div className="native-user-profile-menu-head"><strong>SUBLIME</strong><span>@sublime</span></div>
        <div className="native-user-profile-menu-badges" aria-label="Insígnias do perfil"><span><Gamepad2 size={13} /></span><span><Sparkles size={13} /></span><span><MessageCircle size={13} /></span><span><Star size={13} /></span><b>+2</b></div>
      </div>
      <button type="button" className="native-user-profile-collection" onClick={onClose}><Gamepad2 size={16} /><span>Coleção de jogos</span><ChevronRight size={16} /></button>
      {menuGroups.map((group, groupIndex) => <div className="native-user-profile-menu-list" key={`group-${groupIndex}`}>
        {group.map(({ label, icon: Icon, trailing }) => label === 'Invisível' ? <div className="native-profile-status-anchor" key={label} onMouseEnter={() => setStatusMenuOpen(true)} onMouseLeave={() => setStatusMenuOpen(false)}>
          <button type="button" role="menuitem" onClick={(event) => event.stopPropagation()}><Icon size={16} /><span>{label}</span>{trailing === '!' && <b aria-label="Status invisível">!</b>}<ChevronRight size={16} /></button>
          {statusMenuOpen && <div className="native-profile-status-menu" role="menu" aria-label="Status de presença" onMouseEnter={() => setStatusMenuOpen(true)} onMouseLeave={() => setStatusMenuOpen(false)}>
            <button type="button" role="menuitem" onClick={onClose}><i className="native-profile-status-icon is-online" />Disponível</button>
            <button type="button" role="menuitem" onClick={onClose}><i className="native-profile-status-icon is-idle">◔</i>Ausente<ChevronRight size={16} /></button>
            <button type="button" role="menuitem" onClick={onClose}><i className="native-profile-status-icon is-dnd">−</i><span><strong>Não perturbar</strong><small>Você não receberá notificações na área de trabalho</small></span><ChevronRight size={16} /></button>
            <button type="button" role="menuitem" onClick={onClose}><i className="native-profile-status-icon is-invisible" /><span><strong>Invisível</strong><small>Você vai aparecer Off-line</small></span><ChevronRight size={16} /></button>
            <div className="native-profile-status-divider" />
            <button type="button" role="menuitem" onClick={onClose}><Bell size={17} /><span><strong>Modo Foco (BETA)</strong><small>Desativa notificações da área de trabalho e sons de mensagem.</small></span><ChevronRight size={16} /></button>
          </div>}
        </div> : <button type="button" key={label} role="menuitem" onClick={onClose}><Icon size={16} /><span>{label}</span>{trailing === '!' && <b aria-label="Status invisível">!</b>}{trailing === 'chevron' && <ChevronRight size={16} />}</button>)}
      </div>)}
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
  const [directMessageOrder, setDirectMessageOrder] = useState(directMessages)
  const [showAddFriend, setShowAddFriend] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const profileTriggerRef = useRef<HTMLButtonElement | null>(null)
  const [profileModalContact, setProfileModalContact] = useState<string | null>(null)
  const [profileModalTab, setProfileModalTab] = useState<ProfileTab>('Atividade')
  const [updateAvailable, setUpdateAvailable] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [serverModal, setServerModal] = useState<'create' | 'join' | 'template' | null>(null)

  const createServer = (name: string) => {
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'SV'
    const server = { label: name, initials, tone: 'violet' as const }
    setServers((current) => [server, ...current.filter((item) => item.label !== name)])
    setActiveServer(name)
    setCreatedServerName(name)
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
      <div className={`native-shell${activeMenu === 'Página do Nitro' ? ' native-shell--nitro' : ''}${settingsOpen ? ' native-shell--settings' : ''}${createdServerName && activeServer === createdServerName ? ' native-shell--server' : ''}${createdServerName && activeServer === createdServerName && !membersVisible ? ' native-shell--server-members-hidden' : ''}`}>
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

      {createdServerName && activeServer === createdServerName ? <NativeServerWorkspace serverName={createdServerName} membersVisible={membersVisible} onToggleMembers={() => setMembersVisible((visible) => !visible)} /> : <>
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
            <button className="native-dock-action" aria-label="Configurações de áudio"><ChevronDown size={16} /></button>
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
      </>}
      </div>
      {profileModalContact && <DirectProfileModal contact={profileModalContact} initialTab={profileModalTab} onClose={() => setProfileModalContact(null)} onOpenConversation={openDirectMessage} />}
      {serverModal === 'create' && <NativeServerCreateModal onClose={() => setServerModal(null)} onMoreOptions={() => setServerModal('join')} onCreate={createServer} />}
      {serverModal === 'join' && <NativeServerJoinModal mode="join" onClose={() => setServerModal(null)} onBack={() => setServerModal('create')} onOpenTemplate={() => setServerModal('template')} onJoin={joinServer} />}
      {serverModal === 'template' && <NativeServerJoinModal mode="template" onClose={() => setServerModal(null)} onBack={() => setServerModal('join')} onOpenTemplate={() => setServerModal('template')} onJoin={joinServer} />}
    </div>
  )
}
