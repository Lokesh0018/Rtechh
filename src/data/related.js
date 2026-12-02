// Links between services, capabilities and projects, derived from the source
// project records (scope / category / client text) — no relationships are invented.
import { PROJECTS } from './projects.js'
import { CAPABILITIES, SERVICES } from './services.js'

// keyword tests on a project's scope + category + client + capacity
const RULES = {
  'ferro-alloy-design-engineering': /design|consult/i,
  'heavy-steel-fabrication-erection': /fabricat|erection|execution/i,
  'heavy-equipment-fabrication-supply-vizag': /equipment|supply|electrode/i,
  'ferro-alloy-epc-contracts': /\bepc\b/i,
  'briquetting-plants': /briquet/i,
  'sintering-plants': /sinter/i,
  'metal-recovery-plant': /\bmrp\b|metal recovery/i,
  'om-services': /o\s*&\s*m|operation/i,
  'project-management-services': /project management|pmc|monitor/i,
  'basic-detailed-design': /design/i,
  'furnace-engineering': /design|engineering/i,
  'equipment-supply': /equipment|supply/i,
  'electrode-assembly': /electrode/i,
  'construction-erection': /erection|execution|construction/i,
  'installation-commissioning': /commission|execution/i,
  'qa-qc-inspection': /fabricat|supply/i,
  'furnace-upgradation': /renovat|upgrad|modif/i,
  'troubleshooting': /troubleshoot|renovat/i,
  'project-monitoring': /execution|epc/i,
  'epc-projects': /\bepc\b/i,
}
const hay = (p) => `${p.scope} ${p.category} ${p.client} ${p.capacity}`

export function relatedProjects(slug, limit = 6) {
  const rule = RULES[slug]
  if (!rule) return []
  return PROJECTS.filter((p) => rule.test(hay(p))).slice(0, limit)
}

export function findService(slug) {
  return SERVICES.find((s) => s.slug === slug) || CAPABILITIES.find((c) => c.slug === slug) || null
}

export function relatedServices(slug, limit = 3) {
  const all = [...SERVICES, ...CAPABILITIES]
  const i = all.findIndex((s) => s.slug === slug)
  const pool = all.filter((s) => s.slug !== slug)
  // neighbours in the source order, so related items share a theme
  return Array.from({ length: limit }, (_, k) => pool[(Math.max(i, 0) + k) % pool.length])
}

// real photographs that show a specific project (matched by the source captions)
export const PROJECT_PHOTOS = {
  'rajadhi-raj': [{ src: '/assets/industry/simn-plant-hd.jpg', title: '4 x 22.50 MVA SiMn Plant', tag: 'ATCHUTHAPURAM SITE' }],
  'berry-alloys-2': [{ src: '/assets/industry/fecr-smelting-plant-hd.jpg', title: '5 x 9.0 MVA FeCr Plant', tag: 'SMELTING COMPLEX' }],
  'berry-alloys-sinter': [
    { src: '/assets/industry/sinter-plant-crane-hd.jpg', title: '100 TPH Sinter Plant', tag: 'BERRY ALLOYS PROJECT' },
    { src: '/assets/industry/dust-collector-hoppers-hd.jpg', title: 'Dust Collector & Ducting', tag: 'ENVIRONMENTAL SYSTEMS' },
  ],
}

/* A photograph for every project's card and page header — only one that matches the
   project (asked for): the project's own site photo where there is one (above);
   otherwise a representative R TECHH photo of exactly that kind of plant, taken in
   turn from these pools so neighbouring cards differ. Furnace (MVA) projects get
   only furnace and plant photographs — no people, workshop or machinery shots.
   Plants with no matching photograph (grinding and rolling mills, rubber, carbon
   paste) get none: their card shows plain dark steel instead of an unrelated photo.
   (Photos that show one specific client's plant are kept to that project only.) */
const PHOTO_POOLS = {
  // submerged arc furnace plants (the MVA projects): furnaces, electrodes, tapping,
  // the furnace transformer yard, plant structures and aerial views of plant sites
  saf: [
    '/assets/ferro-alloy/saf-furnace-plant-structure-hd.jpg',
    '/assets/industry/saf-furnace-tapping-hd.jpg',
    '/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_9.46.10_AM.jpeg',
    '/assets/ferro-alloy/saf-electrode-cooling-tubes-hd.jpg',
    '/assets/ferro-alloy/saf-transformer-substation-hd.jpg',
    '/assets/industry/saf-structural-erection-hd.jpg',
    '/assets/ferro-alloy/saf-electrode-contact-clamps-hd.jpg',
    '/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_9.32.20_AM.jpeg',
    // (not saf_electrode_slipping_device.jpg or cooling_tower_water_system.jpg: they
    // carry a phone camera's "Shot on…" mark)
    '/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_9.46.13_AM.jpeg',
    '/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_9.32.19_AM.jpeg',
  ],
  sinter: ['/assets/sintering/sinter_strand_plant_bay.jpg', '/assets/sintering/sinter_box_battery_fans.jpg', '/assets/sintering/sinter_conveyor_gallery.jpg'],
  briquetting: ['/assets/briquetting/briquetting-plant-structure-hd.jpg', '/assets/briquetting/high-pressure-roller-press-hd.jpg'],
  // (not slag_crushing_conveyor_circuit.jpg or slag_vibratory_crusher_unit.jpg: they
  // carry a phone camera's "Shot on…" mark)
  mrp: ['/assets/metal-recovery/metal_recovery_jig_fabrication.jpg', '/assets/metal-recovery/jigging-separator-tank-hd.jpg', '/assets/metal-recovery/rotary_scrubber_trommel_shell.jpg'],
  // grinding and rolling mills, rubber, carbon paste: no matching photograph
  works: [],
}
/* Plants R TECHH has no photograph of (grinding and rolling mills, rubber, carbon
   paste): a free-licence photograph of the same kind of plant from Wikimedia Commons
   (asked for), with the credit its licence asks for — shown under "Image credits"
   on the Projects page and on the project's own page. */
export const WEB_PHOTOS = {
  'sgx-minerals': {
    src: '/assets/projects-web/grinding-mill.jpg',
    subject: 'Industrial ball mill',
    author: 'Vyacheslav Bukharov',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:%D0%9A%D0%BE%D1%80%D0%BF%D1%83%D1%81_%D0%BC%D0%B5%D0%BB%D1%8C%D0%BD%D0%B8%D1%86%D1%8B.jpg',
  },
  'vizag-steel-rolling': {
    src: '/assets/projects-web/rolling-mill.jpg',
    subject: 'Bar rolling mill',
    author: 'European Coal and Steel Community',
    license: 'CC BY-SA 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:ECSC_Financial_report_1989_Allevard_Laminoir_%C3%A0_rond.jpg',
  },
  'prince-ton': {
    src: '/assets/projects-web/rubber-factory.jpg',
    subject: 'Rubber products factory',
    author: 'Matti Poutvaara',
    license: 'CC BY 4.0',
    url: 'https://commons.wikimedia.org/wiki/File:Ty%C3%B6t%C3%A4_tehtaassa_Nokialla_1965_(HK19880108-11231).tif',
  },
  'neo-carbons-1': {
    src: '/assets/projects-web/petroleum-coke.jpg',
    subject: 'Petroleum coke for carbon paste',
    author: 'romanm',
    license: 'CC BY-SA 2.5 SI',
    url: 'https://commons.wikimedia.org/wiki/File:Petrolkoks_IMG_6160.jpg',
  },
  'neo-carbons-2': {
    src: '/assets/projects-web/petroleum-coke-stockpile.jpg',
    subject: 'Petroleum coke stockpile',
    author: 'romanm',
    license: 'CC BY-SA 2.5 SI',
    url: 'https://commons.wikimedia.org/wiki/File:Petrolkoks_IMG_6151.jpg',
  },
}

const kindOf = (p) =>
  /\bMRP\b/.test(p.capacity) ? 'mrp' : /sinter/i.test(p.capacity) ? 'sinter' : /briquett/i.test(p.capacity) ? 'briquetting' : /MVA/.test(p.capacity) ? 'saf' : 'works'
const PHOTO_OF = (() => {
  const used = {}
  const map = {}
  for (const p of PROJECTS) {
    const own = PROJECT_PHOTOS[p.id]?.[0]
    if (own) {
      map[p.id] = { src: own.src, alt: own.title, own: true }
      continue
    }
    const web = WEB_PHOTOS[p.id]
    if (web) {
      map[p.id] = { src: web.src, alt: '', own: false, credit: web }
      continue
    }
    const kind = kindOf(p)
    // furnace projects take turns within their alloy (as the Projects page groups
    // them), each alloy starting at a different photo, so neither neighbouring cards
    // in a row nor neighbouring rows repeat a photo
    const alloy = /^FeCr/.test(p.product) ? 'fecr' : /^FeSi/.test(p.product) ? 'fesi' : 'simn'
    const key = kind === 'saf' ? `saf:${alloy}` : kind
    const start = { 'saf:fecr': 3, 'saf:fesi': 6 }[key] || 0
    const n = (used[key] = (used[key] ?? -1) + 1)
    const pool = PHOTO_POOLS[kind]
    map[p.id] = { src: pool.length ? pool[(n + start) % pool.length] : null, alt: '', own: false }
  }
  return map
})()
// { src, alt, own, credit? }: alt is empty for representative photos (they don't show
// this project); credit is set for the Wikimedia Commons photos; src is null where
// there is no matching photograph
export const projectPhoto = (p) => PHOTO_OF[p.id]

export function relatedToProject(project, limit = 3) {
  const same = PROJECTS.filter((p) => p.id !== project.id && (p.product === project.product || p.country === project.country))
  return same.slice(0, limit)
}
