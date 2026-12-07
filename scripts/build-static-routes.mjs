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
//
// Each copy also gets the page's own title, description and link-preview tags
// (Open Graph / Twitter) and a canonical address, so search engines and shared links
// (WhatsApp, LinkedIn …) show the right page (performance review P1). The words come
// from the site's own data — nothing new is written here.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SITE_URL = 'https://rtechh.in' // the live address (for canonical and preview links)

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const data = (f) => import(pathToFileURL(join(root, 'src', 'data', f)).href)

const { SERVICES, CAPABILITIES } = await data('services.js')
const { PROJECTS } = await data('projects.js')
const { BRAND, TAGLINE, FOOTER } = await data('site.js')
const { ABOUT_PAGE, CONTACT_PAGE, ENGINEERING_PAGE, GALLERY_PAGE } = await data('pages.js')
const { LOCATIONS } = await data('projects.js')
const { IMAGE_SIZES } = await data('imageSizes.js')

// a resized copy of a photo about 1200 px wide, as an absolute address (preview image)
function previewImage(src) {
  const m = src && IMAGE_SIZES[src]
  if (!m) return src ? SITE_URL + src : null
  const w = m.v.find((x) => x >= 1200) || m.v[m.v.length - 1]
  const path = w ? `/images/_r/${src.slice('/images/'.length).replace(/\.[a-z0-9]+$/i, '')}-${w}.webp` : src
  return SITE_URL + path
}
const clip = (s, n = 160) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim()
  return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t
}
const clientName = (c) => String(c).replace(/^M\/s\.?\s*/i, '')

const HOME_IMAGE = '/images/home/epc-plant-hall-hd.jpg'
const pages = [
  // "DESIGN • ENGINEERING • CONSTRUCTION" → "Design • Engineering • Construction" (as before)
  { path: '/', title: `${BRAND} | ${TAGLINE.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}`, description: FOOTER.summary, image: HOME_IMAGE },
  { path: '/about', title: 'About', description: ABOUT_PAGE.intro, image: ABOUT_PAGE.heroImage },
  { path: '/services', title: 'Services', description: FOOTER.summary, image: '/images/industry/furnace-building-crane-hd.jpg' },
  {
    path: '/projects',
    title: 'Projects',
    description: 'Ferro Alloy and Submerged Electric Arc Furnace projects across India and international markets — design, consultancy, equipment supply, execution and complete EPC.',
    image: '/images/industry/sinter-plant-crane-hd.webp',
  },
  { path: '/engineering', title: 'Engineering', description: ENGINEERING_PAGE.intro, image: '/images/engineering/furnace-structure-twin-hd.webp' },
  { path: '/gallery', title: 'Gallery', description: GALLERY_PAGE.intro, image: '/images/site/site-photo-01.webp' },
  {
    path: '/global',
    title: 'Global',
    description: `Ferro alloy and furnace projects for clients in ${LOCATIONS.length} countries, delivered from our base in Visakhapatnam, India.`,
    image: '/images/global/global-hero-wide.webp',
  },
  { path: '/contact', title: 'Contact', description: CONTACT_PAGE.intro, image: '/images/contact/contact-hero.webp' },
  ...SERVICES.map((s) => ({ path: `/services/${s.slug}`, title: s.cardTitle || s.title, description: s.summary || s.intro, image: s.heroImage || s.cardImage })),
  ...CAPABILITIES.map((c) => ({ path: `/services/${c.slug}`, title: c.title, description: c.summary || c.description, image: (c.images && c.images[0] && (c.images[0].src || c.images[0])) || HOME_IMAGE })),
  ...PROJECTS.map((p) => ({
    path: `/projects/${p.id}`,
    title: `${clientName(p.client)} — ${p.capacity}`,
    description: [p.product, p.scope, p.location].filter(Boolean).join(' · '),
    image: '/images/industry/sinter-plant-crane-hd.webp',
  })),
]

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function withHead(html, page) {
  const fullTitle = page.path === '/' ? page.title : `${page.title} | ${BRAND}`
  const desc = clip(page.description)
  const url = SITE_URL + page.path
  const img = previewImage(page.image)
  const tags = [
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(BRAND)}" />`,
    `<meta property="og:title" content="${esc(fullTitle)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    img && `<meta property="og:image" content="${esc(img)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(fullTitle)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    img && `<meta name="twitter:image" content="${esc(img)}" />`,
  ].filter(Boolean)
  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(fullTitle)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(desc)}" />`)
    .replace('</head>', `    ${tags.join('\n    ')}\n  </head>`)
}

const index = join(dist, 'index.html')
if (!existsSync(index)) throw new Error('dist/index.html not found — run vite build first')
const template = readFileSync(index, 'utf8')
let n = 0
for (const page of pages) {
  const dir = page.path === '/' ? dist : join(dist, ...page.path.split('/').filter(Boolean))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), withHead(template, page))
  n++
}
console.log(`static-routes: ${n} page addresses given their own index.html, title and preview tags`)
