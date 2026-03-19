import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Change 'futureflex-tracker' to your actual GitHub repo name
  base: '/futureflex-tracker/',
})
