import { motion, useReducedMotion } from 'framer-motion'
import { Link } from 'react-router-dom'
import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import ServiceCarousel from '../sections/services/ServiceCarousel.jsx'
import ServiceHeroWide from '../components/shared/ServiceHeroWide.jsx'
import { EASE } from '../components/ui/Reveal.jsx'
import { CAPABILITIES, SERVICES } from '../data/services.js'
import usePageTitle from '../hooks/usePageTitle.js'
import './ServicesPage.css'

// real photographs only on the cards (the design service's card is now R TECHH's own
// design office photo, so no stand-in is needed)
const CARD_PHOTO = {}
const rise = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -8% 0px' },
  transition: { duration: 0.6, ease: EASE, delay },
})
// "DESIGN & ENGINEERING" → "Design & Engineering"
const titleCase = (s) =>
  s
    .toLowerCase()
    .replace(/(^|\s|&)\S/g, (c) => c.toUpperCase())
    .replace(/\bO&m\b/, 'O&M')
    .replace(/\bEpc\b/, 'EPC')

export default function ServicesPage() {
  usePageTitle('Services')
  const reduce = useReducedMotion()
  return (
    <div className="pg pg-services">
      {/* the photo as the whole header's background with a soft dark shade, like the
          About page (asked for) */}
      <ServiceHeroWide
        short
        orange
        eyebrow="OUR CORE SERVICES"
        title="SERVICES & CAPABILITIES"
        // (the line of text under the heading — "Comprehensive engineering, procurement,
        // fabrication…" — was removed: asked for, 2026-12-01)
        crumbs={[{ label: 'SERVICES' }]}
        // the furnace plant with its overhead crane as the whole header's background,
        // like the About page (asked for: this photo, "background lo pettu"); its own
        // photo, on no other page and on none of the service cards
        image="/images/industry/furnace-building-crane-hd.jpg"
        imageAlt="Ferro alloy furnace plant with its overhead crane and steel structure"
        focus="30% 45%"
        // the user's own header picture (2026-11-28): the crane photo on the left and,
        // behind a slanted white line on the right, the furnace tapping into the ladle
        // (chosen to match: the same kind of plant, yellow railings and steel)
        side={{ src: '/images/industry/saf-furnace-tapping-hd.jpg', alt: 'Submerged arc furnace tapping molten metal into a ladle', focus: '50% 42%', vivid: true }}
      />

      {/* the nine services as a centre-focus carousel (the user's "theme carousel"
          reference): the chosen card large in the middle, smaller ones on each side,
          moving on by itself; a tag, the title, a short line and "Explore Service" */}
      <section className="sv-row-sec" aria-label="Our services">
        <ServiceCarousel
          services={SERVICES}
          photoOf={(s) => CARD_PHOTO[s.slug] || s.cardImage}
          tagOf={(s) => titleCase(s.category)}
          label={`${SERVICES.length} services`}
        />
      </section>

      {/* the eleven core capabilities as simple white cards on light blue; the last
          one (complete EPC) is wider and navy, and fills the 4 × 3 grid */}
      <section className="svc" aria-labelledby="svc-h">
        <div className="frame">
          <motion.p className="svc-eyebrow" {...rise(reduce)}>
            CORE CAPABILITIES
          </motion.p>
          <motion.h2 id="svc-h" className="svc-title" {...rise(reduce, 0.05)}>
            Design, Engineering &amp; <span>EPC Capabilities</span>
          </motion.h2>
          <ul className="svc-grid">
            {CAPABILITIES.map((c, i) => {
              const wide = i === CAPABILITIES.length - 1 && CAPABILITIES.length % 4 === 3
              return (
                <motion.li key={c.slug} className={wide ? 'is-wide' : undefined} {...rise(reduce, 0.08 + (i % 4) * 0.05)}>
                  <Link to={`/services/${c.slug}`} className="svc-card">
                    <span className="svc-cat">{c.category}</span>
                    <span className="svc-name">{c.title}</span>
                    <span className="svc-text">{c.summary}</span>
                  </Link>
                </motion.li>
              )
            })}
          </ul>
        </div>
      </section>

      <EnquiryBand secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}
