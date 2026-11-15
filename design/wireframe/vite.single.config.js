// Builds the board as one self-contained HTML file (ploca.html) that opens without npm or a server.
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  base: './',
  define: { 'process.env.IS_PREACT': JSON.stringify('false') },
  build: {
    outDir: 'dist-single',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    modulePreload: false,
    rolldownOptions: { output: { inlineDynamicImports: true } },
  },
})
