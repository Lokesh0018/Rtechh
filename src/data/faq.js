// Common questions with answers built from the site's own data (services, project
// countries). Shown on the Contact page and written into the page's raw HTML and
// FAQ structured data for search engines and AI answer engines
// (scripts/build-static-routes.mjs), so both always say the same thing.
//
// The last three (added 2026-12-30, for answer engines) answer what people ask an AI
// assistant about the company itself (who, where, what size) in one self-contained
// sentence each, again only from the site's own facts.
import { BRAND, BRAND_ONE_WORD, FORMER_NAME, FOOTER } from './site.js'
import { HERO } from './home.js'
import { LOCATIONS, PROJECTS } from './projects.js'
import { SERVICE_NAMES } from './serviceNames.js'

const list = (a) => a.join(', ').replace(/, ([^,]*)$/, ' and $1')
const COUNTRIES = LOCATIONS.map((l) => l.country.replace(/ \(Dubai\)$/, ''))
// "SAF design experience from 2.6 to 51 MVA" (the Home page's own figure)
const MVA = (HERO.points.find((p) => /MVA/.test(p)) || '').match(/from ([\d.]+) to ([\d.]+) MVA/)

export const CONTACT_FAQ = [
  {
    q: 'What should I include in my enquiry?',
    a: 'The furnace capacity (MVA), the ferro alloy you plan to produce, the site location and the scope you need from us — design, equipment, construction or a complete EPC. Drawings or specifications help; you can send them by email or WhatsApp.',
  },
  {
    q: 'Do you take up projects outside India?',
    a: `Yes. Alongside India, our project records include ${list(COUNTRIES.filter((c) => c !== 'India'))}.`,
  },
  {
    q: 'What services can you provide?',
    a: `${list(SERVICE_NAMES)}.`,
  },
  {
    q: 'Can you upgrade or troubleshoot an existing furnace?',
    a: 'Yes — furnace upgradation, commissioning and troubleshooting are part of our work. Choose the matching project type in the form and describe the current set-up.',
  },
  {
    q: `What is ${BRAND_ONE_WORD}?`,
    a: `${BRAND_ONE_WORD} (${BRAND}, formerly ${FORMER_NAME}) is an engineering company in Visakhapatnam, Andhra Pradesh, India. ${FOOTER.summary.replace(BRAND, 'It')}`,
  },
  {
    q: `Where is ${BRAND} located?`,
    a: `Our office is at ${FOOTER.address.replace(/^#/, '')}. Call ${FOOTER.phones.join(' or ')}, or email ${FOOTER.email}.`,
  },
  ...(MVA
    ? [
        {
          q: 'What size of furnaces do you design?',
          a: `Submerged Electric Arc Furnaces (SAF) from ${MVA[1]} to ${MVA[2]} MVA, across ${PROJECTS.length} Ferro Alloy and SAF projects in ${COUNTRIES.length} countries.`,
        },
      ]
    : []),
]
