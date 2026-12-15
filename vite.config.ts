import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site from /<repo>/; Tauri builds use the root.
  base: process.env.GITHUB_PAGES === 'true' ? '/roulette-royale/' : '/',
  plugins: [react(), tailwindcss()],
})
