import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  test: {
    include: ['src/**/*.{test,spec}.{js,jsx,ts,tsx}'],
  },
})
