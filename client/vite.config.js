import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '../', '')
  const backendUrl = env.BACKEND_URL || 'http://localhost:5000'

  return {
    plugins: [react(), tailwindcss()],
    envDir: '../',
    envPrefix: ['VITE_', 'FRONTEND_URL', 'BACKEND_URL'],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: backendUrl,
          changeOrigin: true,
        },
        '/uploads': {
          target: backendUrl,
          changeOrigin: true,
        },
        '/socket.io': {
          target: backendUrl,
          ws: true,
          changeOrigin: true,
        }
      }
    }
  }
})
