import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Only app connection settings are browser configuration; exclude platform metadata.
  envPrefix: 'VITE_SUPABASE_',
  build: {
    rolldownOptions: {
      input: {
        app: 'index.html',
        privacy: 'privacy/index.html',
        terms: 'terms/index.html',
        licenses: 'licenses/index.html',
      },
    },
  },
})
