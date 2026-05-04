import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  build: {
    // Raise the chunk size warning threshold slightly — Three.js is intentionally large
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        // Manual chunk splitting: keeps Three.js out of the main bundle so it
        // loads lazily (matches the dynamic import() in HeroBackground)
        manualChunks(id) {
          if (id.includes('node_modules/three')) return 'three'
          if (id.includes('node_modules/react-dom')) return 'react-dom'
          if (id.includes('node_modules/react/')) return 'react'
        },
      },
    },

    // Minify with esbuild (Vite default) — ensure it's not accidentally disabled
    minify: 'esbuild',

    // Generate source maps for production debugging (remove if you prefer not to ship them)
    sourcemap: false,

    // Target modern browsers — smaller output, no legacy polyfills
    target: 'es2020',
  },

  server: {
    historyApiFallback: true,
    allowedHosts: ['somewhat-reductions-records-maintains.trycloudflare.com'],
  },

  preview: {
    historyApiFallback: true,
    allowedHosts: ['somewhat-reductions-records-maintains.trycloudflare.com'],
  },

  // Ensure assets (images, fonts) get content-hash filenames for long-term caching
  assetsInlineLimit: 4096, // inline assets < 4KB as base64, larger ones get hashed files
})