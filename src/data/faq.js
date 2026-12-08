// Common questions with answers built from the site's own data (services, project
// countries). Shown on the Contact page and written into the page's raw HTML and
// FAQ structured data for search engines and AI answer engines
// (scripts/build-static-routes.mjs), so both always say the same thing.
import { LOCATIONS } from './projects.js'
import { SERVICE_NAMES } from './serviceNames.js'

const list = (a) => a.join(', ').replace(/, ([^,]*)$/, ' and $1')
const COUNTRIES = LOCATIONS.map((l) => l.country.replace(/ \(Dubai\)$/, ''))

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
]
