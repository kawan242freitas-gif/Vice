import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const noStoreHeaders = { 'Cache-Control': 'no-store' }

export default defineConfig({
  plugins: [react()],
  server: { headers: noStoreHeaders },
  preview: { headers: noStoreHeaders },
})
