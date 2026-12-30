// Run after `vite build` (see package.json). Gives every page address its own
// index.html in dist — dist/about/index.html, dist/services/<slug>/index.html … —
// and writes the files search engines and AI answer engines read.
//
// Why own files: on plain web hosting (Hostinger) a page that is opened directly or
// refreshed — rtechh.in/about — is looked up as a file. On 2026-11-25 rtechh.in
// showed "404" on every page but the home page because the .htaccess fallback was
// missing; with these copies the pages open with or without it.
//
// SEO / AEO / GEO (asked for 2026-12-07, for rtechh.in and rtechh.com):
//  - each page gets its own title, description, canonical address and link-preview
//    tags (Open Graph / Twitter);
//  - each page's HTML carries its real content (headings, text, lists, contact
//    details) inside #root, so crawlers that do not run JavaScript — most AI
//    crawlers — read the page; React replaces it as soon as the app starts;
//  - structured data (JSON-LD): the company (ProfessionalService with address,
//    phones, areas served, services offered), the website, the page, its
//    breadcrumb trail, each service, and the Contact page's FAQ;
//  - sitemap.xml, robots.txt (AI crawlers allowed), llms.txt (a plain summary of
//    the company for AI tools) and 404.html (real "not found" status).
// More (asked for 2026-12-30: "allow all agents, SEO AEO GEO"):
//  - robots.txt names every major search engine and AI crawler and allows them all,
//    with a Content-Signal line (search, AI answers and AI training all allowed);
//  - llms-full.txt: the text of every page in one Markdown file, for AI tools;
//  - each page's structured data says when it was last updated (dateModified),
//    collection pages list their items (ItemList), and the company names its other
//    domain (sameAs) so both are read as one company;
//  - sitemap.xml lists each page's main picture (image search).
// All words come from the site's own data (src/data) — nothing new is written here.
//
// Each domain is its own main address (decided 2026-12-07), so the site is built
// once per domain:  SITE_URL=https://rtechh.com node scripts/build-static-routes.mjs
// (default https://rtechh.in). Running it again on the same dist is safe: what it
// added before is taken out first.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const SITE_URL = (process.env.SITE_URL || 'https://rtechh.in').replace(/\/+$/, '')

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const data = (f) => import(pathToFileURL(join(root, 'src', 'data', f)).href)

const { SERVICES, CAPABILITIES } = await data('services.js')
const { PROJECTS, LOCATIONS } = await data('projects.js')
const { BRAND, BRAND_ONE_WORD, FORMER_NAME, SHORT_NAMES, TAGLINE, FOOTER, NAV } = await data('site.js')
const { ABOUT_PAGE, CONTACT_PAGE, ENGINEERING_PAGE, GALLERY_PAGE } = await data('pages.js')
const { HERO } = await data('home.js')
const { CONTACT_FAQ } = await data('faq.js')
const { IMAGE_SIZES } = await data('imageSizes.js')

/* ------------------------------------------------------------------ helpers */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const plain = (s) => String(s ?? '').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim()
const clip = (s, n = 160) => {
  const t = plain(s)
  return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t
}
const titleCase = (s) => String(s).toLowerCase().replace(/(^|[\s/(&.-])(\w)/g, (m, a, b) => a + b.toUpperCase())
const clientName = (c) => titleCase(String(c).replace(/^M\/s\.?\s*/i, ''))
// the same words as the app's tab title on a project's page (pages/ProjectsPage.jsx)
const projectTitle = (p) => `${clientName(p.client)} — ${p.capacity} ${p.product || ''} Project`.replace(/\s+Project$/, ' Project')
const country = (c) => String(c).replace(/ \(Dubai\)$/, '')
// the page's address: folders end in "/" (the server sends /about to /about/)
const href = (path) => (path === '/' ? '/' : `${path.replace(/\/+$/, '')}/`)
const abs = (path) => SITE_URL + href(path)

// a resized copy of a photo about 1200 px wide, as an absolute address (preview image)
function previewImage(src) {
  const m = src && IMAGE_SIZES[src]
  if (!m) return src ? SITE_URL + src : null
  const w = m.v.find((x) => x >= 1200) || m.v[m.v.length - 1]
  const path = w ? `/images/_r/${src.slice('/images/'.length).replace(/\.[a-z0-9]+$/i, '')}-${w}.webp` : src
  return SITE_URL + path
}

const COUNTRIES = LOCATIONS.map((l) => country(l.country))
const FIRST_OF = {}
{
  const seen = {}
  for (const p of PROJECTS) {
    const key = [p.client, p.capacity, p.product, p.scope, p.location, p.status].join('|')
    FIRST_OF[p.id] = seen[key] ||= p.id
  }
}
const PRODUCTS = [...new Set(PROJECTS.flatMap((p) => String(p.product || '').split('/').map((x) => x.trim())))].filter(Boolean)
const ALLOYS = { FeSi: 'Ferro Silicon (FeSi)', FeCr: 'Ferro Chrome (FeCr)', SiMn: 'Silico Manganese (SiMn)', FeMn: 'Ferro Manganese (FeMn)', 'Mn Alloys': 'Manganese alloys' }
const SERVICE_PAGES = SERVICES.map((s) => ({ path: `/services/${s.slug}`, name: s.cardTitle || s.title, text: s.summary || s.intro }))
const CAPABILITY_PAGES = CAPABILITIES.map((c) => ({ path: `/services/${c.slug}`, name: c.title, text: c.description || c.summary }))

const today = new Date().toISOString().slice(0, 10)

/* ------------------------------------------------------- structured data */
const ORG_ID = `${SITE_URL}/#organization`
const SITE_ID = `${SITE_URL}/#website`
// the same company's other domain (each domain is its own canonical, 2026-12-07)
const OTHER_SITE = /rtechh\.com$/.test(SITE_URL) ? 'https://rtechh.in/' : 'https://rtechh.com/'
const organization = {
  '@type': 'ProfessionalService',
  '@id': ORG_ID,
  name: BRAND,
  alternateName: [BRAND_ONE_WORD, `${BRAND_ONE_WORD} Visakhapatnam`, ...SHORT_NAMES, `${SHORT_NAMES[0]} Visakhapatnam`, FORMER_NAME, `${FORMER_NAME} Visakhapatnam`],
  // the other domain, and the earlier company's website (where the site's content comes from)
  sameAs: [OTHER_SITE, 'https://rsagroups.com/'],
  slogan: titleCase(TAGLINE),
  description: plain(FOOTER.summary),
  url: abs('/'),
  logo: { '@type': 'ImageObject', url: `${SITE_URL}/android-chrome-512x512.png`, width: 512, height: 512 },
  image: previewImage('/images/home/epc-plant-hall-hd.jpg'),
  email: FOOTER.email,
  telephone: FOOTER.phones.map((p) => p.replace(/\s+/g, '')),
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Door No. 47-9-19, Flat No. 302, Second Floor, Sai Grace, Dwarakanagar 3rd Lane',
    addressLocality: 'Visakhapatnam',
    addressRegion: 'Andhra Pradesh',
    postalCode: '530016',
    addressCountry: 'IN',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 17.7286, longitude: 83.3086 },
  hasMap: CONTACT_PAGE.map.link,
  founder: { '@type': 'Person', name: 'Mr. Ramesh' },
  // owner-confirmed (2026-12-08, as on the Google Business Profile): founded December
  // 2026; the Visakhapatnam office is open 24 hours, every day
  foundingDate: '2026-12',
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '00:00',
    closes: '23:59',
  },
  areaServed: COUNTRIES.map((c) => ({ '@type': 'Country', name: c })),
  knowsAbout: [
    'Submerged Electric Arc Furnace (SAF) design',
    'Ferro alloy plant engineering',
    ...PRODUCTS.filter((p) => ALLOYS[p]).map((p) => ALLOYS[p]),
    'Sintering plants',
    'Briquetting plants',
    'Metal recovery plants',
    'EPC contracts',
  ],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: FOOTER.phones[0].replace(/\s+/g, ''),
      email: FOOTER.email,
      areaServed: COUNTRIES,
      availableLanguage: ['English', 'Hindi', 'Telugu'],
    },
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Services',
    itemListElement: SERVICE_PAGES.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, url: abs(s.path) } })),
  },
}
const website = { '@type': 'WebSite', '@id': SITE_ID, url: abs('/'), name: BRAND, inLanguage: 'en', publisher: { '@id': ORG_ID } }

function jsonLd(page) {
  const url = abs(page.canonical || page.path)
  const crumbs = [{ name: 'Home', path: '/' }, ...(page.crumbs || [])]
  const graph = [
    organization,
    website,
    {
      '@type': page.type || 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.fullTitle,
      description: clip(page.description),
      inLanguage: 'en',
      dateModified: today,
      isPartOf: { '@id': SITE_ID },
      about: { '@id': ORG_ID },
      ...(page.list
        ? {
            mainEntity: {
              '@type': 'ItemList',
              numberOfItems: page.list.length,
              itemListElement: page.list.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, url: abs(x.path) })),
            },
          }
        : {}),
      ...(page.img ? { primaryImageOfPage: { '@type': 'ImageObject', url: page.img } } : {}),
      ...(crumbs.length > 1 ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    },
  ]
  if (crumbs.length > 1)
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
    })
  if (page.service)
    graph.push({
      '@type': 'Service',
      '@id': `${url}#service`,
      name: page.service.name,
      serviceType: page.service.type,
      description: clip(page.description, 300),
      url,
      provider: { '@id': ORG_ID },
      areaServed: COUNTRIES.map((c) => ({ '@type': 'Country', name: c })),
    })
  if (page.faq)
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: page.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    })
  // (escape "<" so the JSON can never close the script tag)
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

/* ------------------------------------------- page content in the raw HTML */
const h = {
  p: (t) => (t ? `<p>${esc(plain(t))}</p>` : ''),
  ul: (items) => (items && items.length ? `<ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>` : ''),
  a: (path, text) => `<a href="${esc(href(path))}">${esc(text)}</a>`,
  dl: (rows) => `<dl>${rows.filter((r) => r[1]).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(plain(v))}</dd>`).join('')}</dl>`,
}
const linkList = (items) => h.ul(items.map((s) => `${h.a(s.path, s.name)}${s.text ? ` — ${esc(clip(s.text, 200))}` : ''}`))
const contactBlock = () =>
  `<section><h2>Contact ${esc(BRAND)}</h2>` +
  h.dl([
    ['Address', FOOTER.address],
    ['Phone', FOOTER.phones.join(', ')],
    ['Email', FOOTER.email],
    ['WhatsApp', FOOTER.phones[0]],
  ]) +
  `</section>`
const projectRow = (p) => `${h.a(`/projects/${p.id}`, clientName(p.client))} — ${esc([p.capacity, p.product, p.scope, p.location].filter(Boolean).join(' · '))} (${esc(p.status)})`
const faqBlock = (faq) => `<section><h2>Frequently asked questions</h2>${faq.map((f) => `<h3>${esc(f.q)}</h3>${h.p(f.a)}`).join('')}</section>`

function shell(page) {
  const nav = h.ul(NAV.map((n) => h.a(n.to, titleCase(n.label))))
  return (
    `<div class="pre">` +
    `<header><a href="/" class="pre-brand">${esc(BRAND)}</a> <span>${esc(titleCase(TAGLINE))}</span><nav aria-label="Main">${nav}</nav></header>` +
    `<main><h1>${esc(page.h1 || page.title)}</h1>${page.body || ''}</main>` +
    `<footer>${contactBlock()}<p>${esc(FOOTER.copyright)}</p></footer>` +
    `</div>`
  )
}

/* -------------------------------------------------------------- the pages */
const HOME_IMAGE = '/images/home/epc-plant-hall-hd.jpg'
const pages = [
  {
    path: '/',
    // the one-word name first: what people type ("rtechh")
    // (kept under ~60 characters, the length Google shows)
    title: `${BRAND_ONE_WORD} (${BRAND}) | SAF & Ferro Alloy Plant Engineering`,
    h1: `${BRAND} (${BRAND_ONE_WORD}, formerly ${FORMER_NAME}) — Submerged Arc Furnace and Ferro Alloy Plant Engineering`,
    description: plain(FOOTER.summary).replace(new RegExp(`^${BRAND}`), `${BRAND_ONE_WORD} (${BRAND}, also ${SHORT_NAMES[0]}, formerly ${FORMER_NAME}), Visakhapatnam, India,`),
    image: HOME_IMAGE,
    body:
      h.p(HERO.text) +
      h.p(FOOTER.summary) +
      h.ul((HERO.points || []).map((x) => esc(plain(x)))) +
      `<section><h2>Our services</h2>${linkList(SERVICE_PAGES)}</section>` +
      `<section><h2>Projects</h2>${h.p(`${PROJECTS.length} Ferro Alloy and Submerged Arc Furnace projects in ${COUNTRIES.length} countries: ${COUNTRIES.join(', ')}.`)}${h.a('/projects', 'See all projects')}</section>`,
  },
  {
    path: '/about',
    title: 'About',
    h1: `About ${BRAND} — formerly ${FORMER_NAME}`,
    crumbs: [{ name: 'About', path: '/about' }],
    type: 'AboutPage',
    description: `${BRAND} (formerly ${FORMER_NAME}), Visakhapatnam: ${ABOUT_PAGE.intro}`,
    image: ABOUT_PAGE.heroImage,
    body: h.p(ABOUT_PAGE.intro) + (ABOUT_PAGE.positioning?.paragraphs || []).map(h.p).join(''),
  },
  {
    path: '/services',
    title: 'Services',
    h1: `${BRAND} services — Ferro Alloy and SAF plant design, supply and EPC`,
    crumbs: [{ name: 'Services', path: '/services' }],
    type: 'CollectionPage',
    description: FOOTER.summary,
    image: '/images/industry/furnace-building-crane-hd.jpg',
    list: [...SERVICE_PAGES, ...CAPABILITY_PAGES],
    body: `<section><h2>Services</h2>${linkList(SERVICE_PAGES)}</section><section><h2>Capabilities</h2>${linkList(CAPABILITY_PAGES)}</section>`,
  },
  {
    path: '/projects',
    title: 'Projects',
    h1: `${BRAND} projects — Ferro Alloy and Submerged Arc Furnace plants`,
    crumbs: [{ name: 'Projects', path: '/projects' }],
    type: 'CollectionPage',
    description: 'Ferro Alloy and Submerged Electric Arc Furnace projects across India and international markets — design, consultancy, equipment supply, execution and complete EPC.',
    image: '/images/industry/sinter-plant-crane-hd.webp',
    list: PROJECTS.filter((p) => FIRST_OF[p.id] === p.id).map((p) => ({ name: projectTitle(p), path: `/projects/${p.id}` })),
    body: h.p(`${PROJECTS.length} projects in ${COUNTRIES.join(', ')}.`) + h.ul(PROJECTS.map(projectRow)),
  },
  {
    path: '/engineering',
    title: 'Engineering',
    crumbs: [{ name: 'Engineering', path: '/engineering' }],
    description: ENGINEERING_PAGE.intro,
    image: '/images/engineering/furnace-structure-twin-hd.webp',
    body: h.p(ENGINEERING_PAGE.intro) + `<section><h2>Engineering capabilities</h2>${linkList(CAPABILITY_PAGES)}</section>`,
  },
  {
    path: '/gallery',
    title: 'Gallery',
    crumbs: [{ name: 'Gallery', path: '/gallery' }],
    type: 'CollectionPage',
    description: GALLERY_PAGE.intro,
    image: '/images/site/site-photo-01.webp',
    body: h.p(GALLERY_PAGE.intro),
  },
  {
    path: '/global',
    title: 'Global',
    h1: `${BRAND} worldwide — projects in ${COUNTRIES.length} countries`,
    crumbs: [{ name: 'Global', path: '/global' }],
    description: `Ferro alloy and furnace projects for clients in ${LOCATIONS.length} countries, delivered from our base in Visakhapatnam, India.`,
    image: '/images/global/global-hero-wide.webp',
    body:
      h.p(`Ferro alloy and furnace projects for clients in ${LOCATIONS.length} countries, delivered from our base in Visakhapatnam, India.`) +
      LOCATIONS.map((l) => `<section><h2>${esc(country(l.country))}</h2>${h.p(`${l.projectsCount || ''} projects`.trim())}${h.ul((l.highlights || []).map((x) => esc(plain(x))))}</section>`).join(''),
  },
  {
    path: '/contact',
    title: 'Contact',
    h1: `Contact ${BRAND} — Visakhapatnam, India`,
    crumbs: [{ name: 'Contact', path: '/contact' }],
    type: 'ContactPage',
    description: CONTACT_PAGE.intro,
    image: '/images/contact/contact-hero.webp',
    faq: CONTACT_FAQ,
    body: h.p(CONTACT_PAGE.intro) + faqBlock(CONTACT_FAQ),
  },
  ...SERVICES.map((s) => ({
    path: `/services/${s.slug}`,
    title: s.cardTitle || s.title,
    h1: s.title,
    crumbs: [
      { name: 'Services', path: '/services' },
      { name: s.cardTitle || s.title, path: `/services/${s.slug}` },
    ],
    description: s.summary || s.intro,
    image: s.heroImage || s.cardImage,
    service: { name: s.title, type: titleCase(s.category || s.tag || 'Engineering') },
    inSitemap: true,
    body:
      h.p(s.intro) +
      (s.body || []).map(h.p).join('') +
      (s.checklist?.length ? `<section><h2>${esc(plain(s.checklistTitle || 'Scope'))}</h2>${h.ul(s.checklist.map((x) => esc(plain(x))))}</section>` : '') +
      (s.features?.length ? `<section><h2>Features</h2>${s.features.map((f) => `<h3>${esc(plain(f.title))}</h3>${h.p(f.text)}`).join('')}</section>` : '') +
      (s.compliance ? `<section><h2>${esc(plain(s.compliance.title))}</h2>${h.p(s.compliance.text)}</section>` : '') +
      (s.process?.steps?.length
        ? `<section><h2>${esc(plain(s.process.title))}</h2><ol>${s.process.steps.map((st) => `<li><strong>${esc(plain(st.title))}</strong> — ${esc(plain(st.text))}</li>`).join('')}</ol></section>`
        : ''),
  })),
  ...CAPABILITIES.map((c) => ({
    path: `/services/${c.slug}`,
    title: c.title,
    crumbs: [
      { name: 'Services', path: '/services' },
      { name: c.title, path: `/services/${c.slug}` },
    ],
    description: c.description || c.summary,
    image: (c.images && c.images[0] && (c.images[0].src || c.images[0])) || HOME_IMAGE,
    service: { name: c.title, type: c.category || 'Engineering' },
    body: h.p(c.description || c.summary) + h.p(c.rendersText),
  })),
  // a project's own address opens the Projects page with that project open; these pages
  // are what Google shows for client-name searches (Search Console, 2026-12-08), so each
  // is its own canonical page in the sitemap
  // (two records with exactly the same details — yangchhak-1 / -2 — are one page to
  // search engines: the later one names the first as its canonical and stays out of
  // the sitemap)
  ...PROJECTS.map((p) => ({
    path: `/projects/${p.id}`,
    ...(FIRST_OF[p.id] !== p.id ? { canonical: `/projects/${FIRST_OF[p.id]}`, inSitemap: false } : {}),
    title: projectTitle(p),
    h1: `${clientName(p.client)} — ${[p.capacity, p.product].filter(Boolean).join(' ')} project`,
    crumbs: [
      { name: 'Projects', path: '/projects' },
      { name: clientName(p.client), path: `/projects/${p.id}` },
    ],
    description: `${BRAND} project for ${clientName(p.client)}: ${[p.capacity, p.product && `${p.product} plant`].filter(Boolean).join(' ')}${p.location ? `, ${p.location}` : ''}. Scope: ${p.scope || 'see details'} (${p.status}).`,
    image: '/images/industry/sinter-plant-crane-hd.webp',
    body:
      h.dl([
        ['Client', clientName(p.client)],
        ['Capacity', p.capacity],
        ['Product', p.product],
        ['Scope', p.scope],
        ['Location', p.location],
        ['Status', p.status],
      ]) + h.p(`See all ${PROJECTS.length} ${BRAND} projects:`) + h.a('/projects', 'Projects'),
  })),
]

/* ------------------------------------------------------------ the HTML */
const START = '<!--seo:start-->'
const END = '<!--seo:end-->'
// (kept short: shown only for the moment before the app starts, or to crawlers)
const STYLE =
  '<style>.pre{min-height:100vh;padding:24px max(20px,calc(50vw - 560px));font:16px/1.6 system-ui,-apple-system,Segoe UI,sans-serif;color:#c3d3e0;background:#051a2b}' +
  '.pre a{color:#8fd2ff}.pre h1,.pre h2,.pre h3,.pre .pre-brand{color:#fff}.pre header ul{display:flex;flex-wrap:wrap;gap:4px 18px;padding:0;list-style:none}</style>'

// The Home page's first picture, fetched early on the Home page only (the same choice the
// hero picture makes, components/ui/Img.jsx). A plain tag, not an inline script, so the
// Content-Security-Policy (public/.htaccess) can forbid inline scripts.
const HERO_IMG = '/images/_r/home/epc-plant-hall-hd-'
const HERO_PRELOAD =
  `<link rel="preload" as="image" href="${HERO_IMG}960.webp" fetchpriority="high" imagesizes="100vw" ` +
  `imagesrcset="${HERO_IMG}240.webp 240w, ${HERO_IMG}480.webp 480w, ${HERO_IMG}960.webp 960w, ${HERO_IMG}1448.webp 1448w" />`

function render(template, page) {
  const fullTitle = page.path === '/' ? page.title : `${page.title} | ${BRAND}`
  const desc = clip(page.description)
  const url = abs(page.canonical || page.path)
  const img = previewImage(page.image)
  const p = { ...page, fullTitle, img }
  const tags = [
    page.noindex ? `<meta name="robots" content="noindex, follow" />` : `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`,
    !page.noindex && `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(BRAND)}" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${esc(fullTitle)}" />`,
    `<meta property="og:description" content="${esc(desc)}" />`,
    !page.noindex && `<meta property="og:url" content="${esc(url)}" />`,
    img && `<meta property="og:image" content="${esc(img)}" />`,
    img && `<meta property="og:image:alt" content="${esc(fullTitle)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(fullTitle)}" />`,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
    img && `<meta name="twitter:image" content="${esc(img)}" />`,
    !page.noindex && `<script type="application/ld+json">${jsonLd(p)}</script>`,
    page.path === '/' && HERO_PRELOAD,
    STYLE,
  ].filter(Boolean)
  return template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(fullTitle)}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, `<meta name="description" content="${esc(desc)}" />`)
    .replace('</head>', `    ${START}\n    ${tags.join('\n    ')}\n    ${END}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${START}${shell(page)}${END}</div>`)
}

const index = join(dist, 'index.html')
if (!existsSync(index)) throw new Error('dist/index.html not found — run vite build first')
// the plain page from vite: anything this script added on an earlier run taken out
const template = readFileSync(index, 'utf8')
  .replace(/\s*<!--seo:start-->[\s\S]*?<!--seo:end-->(?=\s*<\/head>)/, '')
  .replace(/<div id="root"><!--seo:start-->[\s\S]*?<!--seo:end--><\/div>/, '<div id="root"></div>')

for (const page of pages) {
  const dir = page.path === '/' ? dist : join(dist, ...page.path.split('/').filter(Boolean))
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'index.html'), render(template, page))
}

// 404: any other address gets the app (which shows its "page not found") with a real
// 404 status (.htaccess: ErrorDocument), so search engines do not index it
writeFileSync(
  join(dist, '404.html'),
  render(template, {
    path: '/404',
    title: 'Page not found',
    noindex: true,
    description: 'This page does not exist.',
    body: h.p('This page does not exist.') + h.p('Go to the home page:') + h.a('/', BRAND),
  }),
)

/* ------------------------------------------------ sitemap, robots, llms */
const inSitemap = pages.filter((p) => p.inSitemap !== false && !p.canonical)
writeFileSync(
  join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
    inSitemap
      .map((p) => {
        const img = previewImage(p.image)
        return `  <url><loc>${esc(abs(p.path))}</loc><lastmod>${today}</lastmod><priority>${p.path === '/' ? '1.0' : p.path.split('/').length > 2 ? '0.7' : '0.8'}</priority>${img ? `<image:image><image:loc>${esc(img)}</image:loc></image:image>` : ''}</url>`
      })
      .join('\n') +
    `\n</urlset>\n`,
)

// Every crawler is allowed (asked for 2026-12-30: "allow all agents, any one to view
// data"). "User-agent: *" already covers them all; the named groups make it explicit
// for crawlers that look for their own name, and Content-Signal (contentsignals.org)
// says the content may be used for search, AI answers and AI training.
const SEARCH_BOTS = ['Googlebot', 'Googlebot-Image', 'Googlebot-News', 'Googlebot-Video', 'Storebot-Google', 'GoogleOther', 'Bingbot', 'BingPreview', 'MSNBot', 'Slurp', 'DuckDuckBot', 'YandexBot', 'Baiduspider', 'Applebot', 'Bravebot', 'Qwantbot', 'SeznamBot', 'PetalBot', 'Mojeek']
const AI_BOTS = [
  // OpenAI (ChatGPT)
  'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ChatGPT-Agent',
  // Anthropic (Claude)
  'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'Claude-Web', 'anthropic-ai',
  // Google (Gemini, AI Overviews), Apple, Amazon, Meta
  'Google-Extended', 'Google-CloudVertexBot', 'Gemini-Deep-Research', 'GoogleAgent-Mariner', 'Applebot-Extended', 'Amazonbot', 'meta-externalagent', 'meta-externalfetcher', 'FacebookBot',
  // Perplexity, DuckDuckGo, Mistral, Cohere, You.com, others
  'PerplexityBot', 'Perplexity-User', 'DuckAssistBot', 'MistralAI-User', 'cohere-ai', 'cohere-training-data-crawler', 'YouBot', 'PhindBot', 'Bytespider', 'TikTokSpider', 'Diffbot', 'CCBot', 'Timpibot', 'ImagesiftBot', 'AI2Bot', 'Kangaroo Bot', 'iaskspider',
]
const group = (bots) => bots.map((b) => `User-agent: ${b}`).join('\n') + '\nAllow: /\n'
writeFileSync(
  join(dist, 'robots.txt'),
  `# ${BRAND} (${BRAND_ONE_WORD}) — ${SITE_URL}\n` +
    `# Everyone is welcome: search engines, AI assistants and people may read, index and cite this site.\n` +
    `# A summary for AI tools: ${SITE_URL}/llms.txt — the full text of every page: ${SITE_URL}/llms-full.txt\n\n` +
    `User-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\n` +
    `# Search engines\n${group(SEARCH_BOTS)}\n` +
    `# AI assistants and answer engines\n${group(AI_BOTS)}\n` +
    `Sitemap: ${SITE_URL}/sitemap.xml\n`,
)

const llms =
  `# ${BRAND}\n\n` +
  `> ${plain(FOOTER.summary)}\n\n` +
  `The full text of every page, in one file: ${SITE_URL}/llms-full.txt\n\n` +
  `${BRAND} (also written ${BRAND_ONE_WORD} or ${SHORT_NAMES.join(' / ')}; formerly ${FORMER_NAME}; ${titleCase(TAGLINE)}) is an engineering company based in Visakhapatnam, Andhra Pradesh, India. ` +
  `It designs Submerged Electric Arc Furnaces (SAF) from 2.6 to 51 MVA and handles Ferro Alloy plant projects from design to commissioning, ` +
  `with ${PROJECTS.length} projects in ${COUNTRIES.length} countries (${COUNTRIES.join(', ')}). ` +
  `Products of the plants it has worked on include ${PRODUCTS.filter((p) => ALLOYS[p]).map((p) => ALLOYS[p]).join(', ')}.\n\n` +
  `## Services\n\n` +
  SERVICE_PAGES.map((s) => `- [${s.name}](${abs(s.path)}): ${clip(s.text, 220)}`).join('\n') +
  `\n\n## Capabilities\n\n` +
  CAPABILITY_PAGES.map((s) => `- [${s.name}](${abs(s.path)}): ${clip(s.text, 220)}`).join('\n') +
  `\n\n## Projects\n\n` +
  PROJECTS.map((p) => `- ${clientName(p.client)}: ${[p.capacity, p.product, p.scope, p.location].filter(Boolean).join('; ')} (${p.status})`).join('\n') +
  `\n\n## Where we work\n\n` +
  LOCATIONS.map((l) => `- ${country(l.country)}${l.projectsCount ? ` (${l.projectsCount} projects)` : ''}${l.highlights?.length ? `: ${l.highlights.map(plain).join('; ')}` : ''}`).join('\n') +
  `\n\n## Frequently asked questions\n\n` +
  CONTACT_FAQ.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n') +
  `\n\n## Contact\n\n- Address: ${FOOTER.address}\n- Phone: ${FOOTER.phones.join(', ')}\n- Email: ${FOOTER.email}\n- WhatsApp: ${FOOTER.whatsapp}\n\n` +
  `## Pages\n\n` +
  pages
    .filter((p) => !p.path.startsWith('/services/') && !p.path.startsWith('/projects/'))
    .map((p) => `- [${p.title === pages[0].title ? 'Home' : p.title}](${abs(p.path)}): ${clip(p.description, 160)}`)
    .join('\n') +
  `\n`
writeFileSync(join(dist, 'llms.txt'), llms)

// llms-full.txt: every page's own text (the same content as its raw HTML) as Markdown,
// so an AI tool can read the whole site in one request
const unesc = (t) => t.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
const toMd = (html) =>
  unesc(
    String(html || '')
      .replace(/<a href="([^"]*)">([\s\S]*?)<\/a>/g, (m, u, t) => `[${t}](${u.startsWith('/') ? SITE_URL + u : u})`)
      .replace(/<h2>/g, '\n\n### ')
      .replace(/<h3>/g, '\n\n#### ')
      .replace(/<\/h[23]>/g, '\n')
      .replace(/<li>/g, '\n- ')
      .replace(/<dt>/g, '\n- **')
      .replace(/<\/dt><dd>/g, ':** ')
      .replace(/<p>/g, '\n\n')
      .replace(/<[^>]+>/g, ''),
  )
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
const llmsFull =
  `# ${BRAND} (${BRAND_ONE_WORD}) — full site text\n\n> ${plain(FOOTER.summary)}\n\n` +
  `Website: ${abs('/')} — summary: ${SITE_URL}/llms.txt — updated ${today}\n\n` +
  pages
    .filter((p) => !p.canonical)
    .map((p) => `---\n\n## ${p.h1 || p.title}\n\nURL: ${abs(p.path)}\n\n${toMd(p.body)}`)
    .join('\n\n') +
  `\n\n---\n\n## Contact\n\n- Address: ${FOOTER.address}\n- Phone: ${FOOTER.phones.join(', ')}\n- Email: ${FOOTER.email}\n- WhatsApp: ${FOOTER.whatsapp}\n`
writeFileSync(join(dist, 'llms-full.txt'), llmsFull)

console.log(`static-routes (${SITE_URL}): ${pages.length} pages with their own HTML, tags and structured data; ${inSitemap.length} in sitemap.xml; robots.txt, llms.txt, llms-full.txt (${Math.round(llmsFull.length / 1024)} KB), 404.html`)
