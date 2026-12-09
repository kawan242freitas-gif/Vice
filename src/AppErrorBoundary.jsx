import { Component } from 'react'

// Evita que um erro de renderização deixe a janela inteira preta no Electron.
export default class AppErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Vision X: erro de renderização', error, info)
    if (/Failed to fetch dynamically imported module|Importing a module script failed/i.test(String(error?.message || ''))) {
      try {
        const key = 'polcord:chunk-reload-at'
        const lastReload = Number(sessionStorage.getItem(key) || 0)
        const now = Date.now()
        if (now - lastReload >= 30_000) {
          sessionStorage.setItem(key, String(now))
          const url = new URL(window.location.href)
          url.searchParams.set('_polcord_reload', String(now))
          window.location.replace(url.toString())
        } else {
          sessionStorage.removeItem(key)
        }
      } catch {
        window.location.reload()
      }
    }
  }

  render() {
    if (this.state.error) return <div className="pc-fatal">
      <h1>Algo deu errado</h1>
      <p>O Vision X encontrou um problema ao exibir esta tela.</p>
      <pre>{String(this.state.error?.message || this.state.error || '').slice(0, 400)}</pre>
      <button type="button" onClick={() => window.location.reload()}>Recarregar</button>
    </div>
    return this.props.children
  }
}
