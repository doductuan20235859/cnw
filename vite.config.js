import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'API_')
  const proxy = { '/api': 'http://127.0.0.1:' + (env.API_PORT || 3001) }
  return {
    plugins: [react()],
    server: { proxy },
    preview: { proxy },
  }
})
