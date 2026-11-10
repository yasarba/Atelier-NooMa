import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), ...(mode === 'los' ? [viteSingleFile()] : [])],
  build: mode === 'los' ? { outDir: 'dist-los' } : {},
  // laravel in server/, composer run dev
  server: { proxy: { '/api': 'http://127.0.0.1:8001' } },
  preview: { proxy: { '/api': 'http://127.0.0.1:8001' } },
}))
