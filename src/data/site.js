// Site-wide content: the name, the navigation menus and the footer (used on every
// page by the header, footer and WhatsApp button). Kept apart from home.js so the
// Home page's text does not load on every page (performance review P4).
// SOURCE: https://rsagroups.com/home, as home.js.

export const BRAND = 'R TECHH'
// the name as one word, as people type it into search ("rtechh"); Google reads
// "R TECHH" as the words "r" and "techh", so it is also written this way (2026-12-07)
export const BRAND_ONE_WORD = 'RTECHH'
// the company's earlier name ("We entered as RS Associates in the Ferro World", home.js);
// written into the footer, page descriptions and structured data so a search for
// "RS Associates" finds the site (asked for, 2026-12-08)
export const FORMER_NAME = 'RS Associates'
// shorter spellings people also search for ("rtech"), written into the home page
// description and the structured data as other names of the company (asked for, 2026-12-30)
export const SHORT_NAMES = ['RTech', 'R Tech']
export const TAGLINE = 'DESIGN • ENGINEERING • CONSTRUCTION'

/* ---------------------------------------------------------------- navigation */
export const NAV = [
  { label: 'HOME', to: '/' },
  { label: 'ABOUT', to: '/about' },
  {
    label: 'SERVICES',
    to: '/services',
    children: [
      { label: 'FERRO ALLOY DESIGN & ENGINEERING', to: '/services/ferro-alloy-design-engineering' },
      { label: 'HEAVY STEEL FABRICATION & ERECTION', to: '/services/heavy-steel-fabrication-erection' },
      { label: 'HEAVY EQUIPMENT FABRICATION/SUPPLY VIZAG', to: '/services/heavy-equipment-fabrication-supply-vizag' },
      { label: 'FERRO ALLOY EPC CONTRACTS', to: '/services/ferro-alloy-epc-contracts' },
      { label: 'BRIQUETTING PLANTS', to: '/services/briquetting-plants' },
      { label: 'SINTERING PLANTS', to: '/services/sintering-plants' },
      { label: 'METAL RECOVERY PLANTS', to: '/services/metal-recovery-plant' },
      { label: 'O&M SERVICES', to: '/services/om-services' },
      { label: 'PROJECT MANAGEMENT SERVICES', to: '/services/project-management-services' },
    ],
  },
  {
    label: 'PROJECTS',
    to: '/projects',
    children: [
      { label: 'ON GOING', to: '/projects?status=ongoing' },
      { label: 'UP COMING', to: '/projects?status=upcoming' },
      // (Commissioned was taken out of the menu on request)
    ],
  },
  { label: 'ENGINEERING', to: '/engineering' },
  { label: 'GALLERY', to: '/gallery' },
  { label: 'GLOBAL', to: '/global' },
  { label: 'CONTACT', to: '/contact' },
]

/* Menu dropdowns (desktop): white rounded lists under SERVICES and PROJECTS, each
   row with a small symbol; the page you're on (and the row you point at) shows in
   soft orange. `icon` picks the symbol in NavDrop.jsx. */
export const SERVICES_DROP = [
  { label: 'All Services', to: '/services', icon: 'all' },
  { label: 'Ferro Alloy Design & Engineering', to: '/services/ferro-alloy-design-engineering', icon: 'design' },
  { label: 'Heavy Steel Fabrication & Erection', to: '/services/heavy-steel-fabrication-erection', icon: 'steel' },
  { label: 'Heavy Equipment Fabrication/Supply — Vizag', to: '/services/heavy-equipment-fabrication-supply-vizag', icon: 'equipment' },
  { label: 'Ferro Alloy EPC Contracts', to: '/services/ferro-alloy-epc-contracts', icon: 'epc' },
  { label: 'Briquetting Plants', to: '/services/briquetting-plants', icon: 'briquetting' },
  { label: 'Sintering Plants', to: '/services/sintering-plants', icon: 'sintering' },
  { label: 'Metal Recovery Plants', to: '/services/metal-recovery-plant', icon: 'recovery' },
  { label: 'O&M Services', to: '/services/om-services', icon: 'om' },
  { label: 'Project Management Services', to: '/services/project-management-services', icon: 'pmc' },
]
export const PROJECTS_DROP = [
  { label: 'All Projects', to: '/projects', icon: 'all' },
  { label: 'On Going', to: '/projects?status=ongoing', icon: 'ongoing' },
  { label: 'Up Coming', to: '/projects?status=upcoming', icon: 'upcoming' },
  // (Commissioned was taken out of the menu on request)
]

/* -------------------------------------------------------------------- footer */
export const FOOTER = {
  summary: `${BRAND} provides Design, Detailed Engineering, Troubleshooting, Equipment Supply, Construction, Installation and Commissioning solutions for Ferro Alloy plants and Submerged Electric Arc Furnace projects.`,
  contactHeading: 'CONTACT US',
  email: 'rtechhvizag@gmail.com',
  phones: ['+91 9000144777', '+91 9963834039'],
  address: '#Door No. 47-9-19, Flat No. 302, Second Floor, Sai Grace, Dwarakanagar 3rd Lane, Visakhapatnam - 530016, AP, India',
  whatsapp: 'https://wa.me/919000144777',
  navHeading: 'NAVIGATION',
  links: [
    { label: 'Basic & Detailed Design', to: '/services/basic-detailed-design' },
    { label: 'Furnace Engineering', to: '/services/furnace-engineering' },
    { label: 'Equipment Supply', to: '/services/equipment-supply' },
    { label: 'Plant Erection & Construction', to: '/services/construction-erection' },
    { label: 'Installation & Commissioning', to: '/services/installation-commissioning' },
    { label: 'Furnace Upgradation', to: '/services/furnace-upgradation' },
    { label: 'QA / QC Inspection', to: '/services/qa-qc-inspection' },
    { label: 'Complete EPC Projects', to: '/services/epc-projects' },
  ],
  copyright: `© 2026 ${BRAND} (${BRAND_ONE_WORD}), formerly ${FORMER_NAME}. All Rights Reserved.`,
  motto: [], // removed at the client's request ("Think Ferro • Think Future")
  credit: { label: 'Developed by', name: 'SHM Technologies', href: 'https://shmtechnologies.com' },
}

