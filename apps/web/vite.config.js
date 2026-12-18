import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL, pathToFileURL } from 'node:url'
import path from 'node:path'

// apps/web is the Vite root. The build still lands in the repository-root `dist/`
// so Netlify's existing `publish = "dist"` contract does not change.
const repoRoot = fileURLToPath(new URL('../..', import.meta.url))

// Dev-only convenience: Netlify serves `/mx-control/` → `/mx-control/index.html`
// via redirects, but the Vite dev server would fall through to the SPA. Mirror
// the production behaviour locally so the panel is testable at /mx-control/.
const mxControlDevIndex = () => ({
  name: 'mx-control-dev-index',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      if (req.url === '/mx-control' || req.url === '/mx-control/') {
        req.url = '/mx-control/index.html'
      }
      next()
    })
  },
})

// Build-time translation gate. The runtime provider throws the same errors, but
// Vite never executes app code during a build — so without this plugin a broken
// dictionary would ship. Any missing locale, unknown locale or catalogue key
// without copy fails `npm run build`.
const i18nGuard = () => ({
  name: 'i18n-guard',
  async buildStart() {
    const i18nDir = fileURLToPath(new URL('../../packages/i18n/src', import.meta.url))
    const catalogPath = fileURLToPath(new URL('../../packages/services/src/catalog.js', import.meta.url))

    const { UI_STRINGS } = await import(pathToFileURL(path.join(i18nDir, 'strings.js')).href)
    const { SERVICE_STRINGS } = await import(pathToFileURL(path.join(i18nDir, 'services.js')).href)
    const { LOCALES } = await import(pathToFileURL(path.join(i18nDir, 'locales.js')).href)
    const { requiredServiceKeys } = await import(pathToFileURL(catalogPath).href)
    const { validateI18n } = await import(pathToFileURL(path.join(i18nDir, 'validate.js')).href)

    const stats = validateI18n({
      uiStrings: UI_STRINGS,
      serviceStrings: SERVICE_STRINGS,
      requiredServiceKeys: requiredServiceKeys(),
    })

    this.info(
      `i18n: ${stats.uiKeys} UI keys + ${stats.serviceKeys} service keys × ${LOCALES.length} locales validated`,
    )
  },
})

export default defineConfig({
  plugins: [react(), mxControlDevIndex(), i18nGuard()],

  resolve: {
    alias: {
      '@mx/brand': fileURLToPath(new URL('../../packages/brand/src', import.meta.url)),
      '@mx/services/catalog': fileURLToPath(new URL('../../packages/services/src/catalog.js', import.meta.url)),
      '@mx/services/localize': fileURLToPath(new URL('../../packages/services/src/localize.js', import.meta.url)),
      '@mx/services': fileURLToPath(new URL('../../packages/services/src', import.meta.url)),
      '@mx/i18n/services': fileURLToPath(new URL('../../packages/i18n/src/services.js', import.meta.url)),
      '@mx/i18n': fileURLToPath(new URL('../../packages/i18n/src', import.meta.url)),
    },
  },

  build: {
    // Shared packages live outside the Vite root, so keep the build output at the
    // repo root (unchanged Netlify publish dir) and allow emptying it.
    outDir: fileURLToPath(new URL('../../dist', import.meta.url)),
    emptyOutDir: true,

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
    allowedHosts: ['split-functionality-bow-originally.trycloudflare.com'],
    // Allow importing source from packages/ (outside the Vite root) during dev.
    fs: { allow: [repoRoot] },
  },

  preview: {
    historyApiFallback: true,
    allowedHosts: ['split-functionality-bow-originally.trycloudflare.com'],
    fs: { allow: [repoRoot] },
  },

  // Ensure assets (images, fonts) get content-hash filenames for long-term caching
  assetsInlineLimit: 4096, // inline assets < 4KB as base64, larger ones get hashed files
})
