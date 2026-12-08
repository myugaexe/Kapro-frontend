import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Saat pengembangan, /api dan /healthz diteruskan ke backend lewat proxy,
// sehingga browser tidak terkena masalah CORS.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  const target = env.VITE_PROXY_TARGET || 'http://77.216.195.90:8105'
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': { target, changeOrigin: true },
        '/healthz': { target, changeOrigin: true },
      },
    },
    test: { environment: 'jsdom', globals: true },
  }
})
