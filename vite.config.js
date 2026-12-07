import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Preload the two main text fonts (Inter and Manrope, Latin) from index.html, so the
// browser fetches them alongside the CSS instead of after it (performance review M1).
// Their file names carry a content hash, so the links are added at build time.
function preloadFonts(patterns) {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const files = Object.keys(ctx.bundle || {}).filter((f) => f.endsWith('.woff2') && patterns.some((p) => p.test(f)))
        return files.map((f) => ({
          tag: 'link',
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${f}`, crossorigin: '' },
          injectTo: 'head',
        }))
      },
    },
  }
}

export default defineConfig({
  plugins: [react(), preloadFonts([/inter-latin-wght-normal/, /manrope-latin-wght-normal/])],
  server: {
    port: 5174,
    strictPort: true,
    host: 'localhost',
    // don't watch the deploy package, build output or photo originals (the zip is
    // locked while it is written: EBUSY)
    watch: { ignored: ['**/*.zip', '**/dist/**', '**/assets-src/**'] },
  },
})
