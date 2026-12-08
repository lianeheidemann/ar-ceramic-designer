import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { serviceWorker } from './build/serviceWorker'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the site from /<repository>/.
  base: '/ar-ceramic-designer/',
  plugins: [react(), serviceWorker()],
})
