import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/__tests__/setup.ts'],
    // Valores de prueba, no secretos: el barrel de widgets arrastra la capa de
    // API y env.ts aborta si faltan. Aqui y no en un .env local, que el CI no
    // tendria.
    env: {
      NEXT_PUBLIC_SUPABASE_URL: 'http://localhost:54321',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
      NEXT_PUBLIC_API_URL: 'http://localhost:3000/api',
    },
    // Playwright tiene su propia carpeta: que Vitest no la toque.
    exclude: ['node_modules/**', 'tests/e2e/**', '.next/**'],
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
})
