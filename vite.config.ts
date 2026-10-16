import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss(), ...(mode === 'los' ? [viteSingleFile()] : [])],
  build: mode === 'los' ? { outDir: 'dist-los' } : {},
  // dev: stuur /api.php door naar de php server (php -S localhost:8000)
  server: { proxy: { '/api.php': 'http://localhost:8000' } },
}))
