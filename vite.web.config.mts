import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'path'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  root: resolve(__dirname, 'src'),
  resolve: {
    alias: { '@': resolve(__dirname, 'src') }
  },
  worker: { format: 'es' },
  optimizeDeps: {
    include: ['pdfjs-dist']
  },
  build: {
    outDir: resolve(__dirname, 'dist/web'),
    emptyOutDir: true
  }
})
