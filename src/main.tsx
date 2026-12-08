import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import AppErrorBoundary from './AppErrorBoundary.jsx'
import SpotifyCallback from './SpotifyCallback.jsx'
import NativeApp from './native/NativeApp'
import './polcord-base.css'
import './app.css'
import './settings-panel.css'
import './cinema-channel.css'
import './light-theme.css'
import './mobile.css'

window.__POLCORD_SPOTIFY_CLIENT_ID = String(import.meta.env.VITE_SPOTIFY_CLIENT_ID || '').trim()

try {
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith('polcord.home.posts.')) continue
    const posts = JSON.parse(localStorage.getItem(key) || '[]')
    if (!Array.isArray(posts)) continue
    const kept = posts.filter((post) => !['polcord-welcome', 'polcord-community'].includes(post?.id)
      && !/Bem-vindo à Home do Vision X|Um espaço para descobrir pessoas/.test(post?.text || ''))
    if (kept.length !== posts.length) localStorage.setItem(key, JSON.stringify(kept))
  }
} catch {
  // localStorage pode estar indisponível no primeiro carregamento nativo.
}

if (window.polcordDesktop?.isDesktop) document.documentElement.dataset.desktop = 'true'

const nativeMode = import.meta.env.VITE_NATIVE_UI === 'true'
const rootView = nativeMode
  ? <AppErrorBoundary><NativeApp /></AppErrorBoundary>
  : window.location.pathname === '/spotify/callback'
    ? <SpotifyCallback />
    : <AppErrorBoundary><App /></AppErrorBoundary>

createRoot(document.getElementById('root')!).render(rootView)
