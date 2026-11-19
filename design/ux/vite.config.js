import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  define: { 'process.env.IS_PREACT': JSON.stringify('false') },
  optimizeDeps: { entries: ['index.html'] },
  server: { allowedHosts: true },
})
