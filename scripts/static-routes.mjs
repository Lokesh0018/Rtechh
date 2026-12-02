// Run after `vite build` (see package.json). Gives every page address its own
// index.html in dist — dist/about/index.html, dist/services/<slug>/index.html,
// dist/projects/<id>/index.html … (copies of dist/index.html; the React app reads the
// address and shows the right page).
//
// Why: on plain web hosting (Hostinger) a page that is opened directly or refreshed —
// rtechh.in/about — is looked up as a file. The .htaccess in public/ sends such
// requests to index.html, but that file starts with a dot, is hidden in file
// managers and is easily left behind on upload: on 2026-11-25 rtechh.in showed
// "404" on every page but the home page for exactly that reason. With these copies
// the pages open with or without .htaccess. (Firebase Hosting does not need them
// either way: firebase.json rewrites everything to index.html.)
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const data = (f) => import(pathToFileURL(join(root, 'src', 'data', f)).href)

const { SERVICES, CAPABILITIES } = await data('services.js')
const { PROJECTS } = await data('projects.js')

const routes = [
  // the pages in src/App.jsx
  '/about', '/services', '/projects', '/engineering', '/gallery', '/global', '/contact',
  ...SERVICES.map((s) => `/services/${s.slug}`),
  ...CAPABILITIES.map((c) => `/services/${c.slug}`),
  ...PROJECTS.map((p) => `/projects/${p.id}`),
]

const index = join(dist, 'index.html')
if (!existsSync(index)) throw new Error('dist/index.html not found — run vite build first')
let n = 0
for (const r of new Set(routes)) {
  const dir = join(dist, ...r.split('/').filter(Boolean))
  mkdirSync(dir, { recursive: true })
  copyFileSync(index, join(dir, 'index.html'))
  n++
}
console.log(`static-routes: ${n} page addresses given their own index.html`)
