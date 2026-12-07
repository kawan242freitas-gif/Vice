interface Window {
  polcordDesktop?: { isDesktop?: boolean }
  __POLCORD_SPOTIFY_CLIENT_ID?: string
}

interface ImportMetaEnv {
  readonly VITE_SPOTIFY_CLIENT_ID?: string
  readonly VITE_NATIVE_UI?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
