import { useEffect, useMemo, useState } from 'react'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { check } from '@tauri-apps/plugin-updater'
import { relaunch } from '@tauri-apps/plugin-process'
import type { LucideIcon } from 'lucide-react'
import {
  Bell,
  ChevronDown,
  Circle,
  Compass,
  Gamepad2,
  Gem,
  Headphones,
  Home,
  MessageCircle,
  Mic,
  MicOff,
  MoreVertical,
  Plus,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  UsersRound,
  Volume2,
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

export default function NativeApp() {
  const [activeServer, setActiveServer] = useState('Início')
  const [activeMenu, setActiveMenu] = useState('Amigos')
  const [filter, setFilter] = useState('Todos')
  const [query, setQuery] = useState('')
  const [selectedFriend, setSelectedFriend] = useState<string | null>(null)
  const [muted, setMuted] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void (async () => {
        try {
          const update = await check()
          if (!update) return
          await update.downloadAndInstall()
          await relaunch()
        } catch (error) {
          console.warn('Não foi possível verificar ou instalar uma atualização do POLCORD.', error)
        }
      })()
    }, 3000)

    return () => window.clearTimeout(timer)
  }, [])

  const visibleFriends = useMemo(() => {
    const normalizedQuery = query.toLowerCase().trim()
    return friends.filter((friend) => {
      const matchesQuery = !normalizedQuery || `${friend.name} ${friend.note}`.toLowerCase().includes(normalizedQuery)
      const matchesFilter = filter === 'Todos' || (filter === 'Disponível' ? friend.online : !friend.online)
      return matchesQuery && matchesFilter
    })
  }, [filter, query])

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
      <div className="native-shell">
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
            <button key={label} className={`native-menu-item${activeMenu === label ? ' is-active' : ''}`} onClick={() => setActiveMenu(label)}>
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
          {['Jack', 'lovely', 'Brava Loja', 'babyano', 'JPOA', 'Discord', 'abreu', 'Barbie'].map((name, index) => (
            <button className="native-dm-row" key={name}>
              <Avatar initials={name.slice(0, 2).toUpperCase()} online={index % 3 === 0} size="small" />
              <span>{name}</span>
              {index === 5 && <b>OFICIAL</b>}
            </button>
          ))}
        </div>

        <div className="native-user-dock">
          <Avatar initials="S" online size="medium" />
          <div className="native-user-copy"><strong>SUBLIME</strong><span>Invisível</span></div>
          <div className="native-user-actions">
            <button className={`native-dock-action${muted ? ' is-muted' : ''}`} aria-label={muted ? 'Ativar microfone' : 'Silenciar microfone'} onClick={() => setMuted(!muted)}>
              {muted ? <MicOff size={17} /> : <Mic size={17} />}
            </button>
            <button className="native-dock-action" aria-label="Configurações de áudio"><ChevronDown size={16} /></button>
            <button className="native-dock-action" aria-label="Desativar som"><Headphones size={17} /></button>
            <button className="native-dock-action" aria-label="Configurações"><Settings size={18} /></button>
          </div>
        </div>
      </aside>

      <main className="native-main">
        <header className="native-main-header">
          <div className="native-title"><UsersRound size={18} /><strong>Amigos</strong></div>
          <div className="native-header-tabs">
            {['Disponível', 'Todos'].map((item) => <button key={item} className={filter === item ? 'is-active' : ''} onClick={() => setFilter(item)}>{item}</button>)}
            <button className="native-add-friend"><Plus size={15} />Adicionar amigo</button>
          </div>
          <div className="native-header-actions"><IconButton label="Caixa de entrada" icon={MessageCircle} /><IconButton label="Notificações" icon={Bell} /></div>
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
                onClick={() => setSelectedFriend(friend.name)}
              >
                <Avatar initials={friend.initials} online={friend.online} size="medium" />
                <span className="native-friend-copy"><strong>{friend.name} {friend.tag && <em>{friend.tag}</em>}</strong><small>{friend.note}</small></span>
                <span className="native-friend-actions"><MessageCircle size={18} /><MoreVertical size={18} /></span>
              </button>
            ))}
            {!visibleFriends.length && <div className="native-empty">Nenhum amigo encontrado.</div>}
          </div>
        </section>
      </main>

      <aside className="native-active-panel">
        <div className="native-active-heading"><strong>Ativo agora</strong><button aria-label="Mais opções"><MoreVertical size={18} /></button></div>
        <div className="native-active-list">
          {activeCards.map((card) => (
            <article className="native-active-card" key={card.name}>
              <div className="native-active-top"><Avatar initials={card.initials} online size="medium" /><div><strong>{card.name}</strong><span>{card.detail}</span></div><Volume2 size={15} /></div>
              {card.avatars && <div className="native-card-avatars">{card.avatars.map((avatar) => <Avatar key={avatar} initials={avatar} size="small" />)}</div>}
              {card.activity && <div className="native-card-activity"><Gamepad2 size={16} /><div><strong>{card.activity}</strong><span>{card.detail}</span></div></div>}
            </article>
          ))}
        </div>
      </aside>
      </div>
    </div>
  )
}
