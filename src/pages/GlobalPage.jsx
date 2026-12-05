import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import Globe3D from '../sections/global/Globe3D.jsx'
import ServicesHero from '../sections/services/ServicesHero.jsx'
import { COUNTRY_CODE } from '../components/shared/ProjectsHero.jsx'
import { LOCATIONS } from '../data/projects.js'
import usePageTitle from '../hooks/usePageTitle.js'
import './GlobalPage.css'

/* Global page: the header is the user's own finished picture of the office wall
   (name, map, heading and the eight country tags in it; clicking a country tag goes
   down to the Earth and turns it there), then a large 3D satellite
   Earth that runs like an explainer-map video — it flies from India (HQ) to each
   client country in turn, drawing the route, with the country's name underneath.
   Clicking a flag on the Earth goes to that country and holds it for a while.
   (The earlier plain heading, and before it the paragraph, figures, "countries by
   region" panel and client directory, were changed on request. Earlier version:
   backups/GlobalPage_2026-11-14.) */
// each country is a fast flight from India (about 1.4 s: back to India, then out
// along the route) and a short while on the ground there (asked for: all fast)
const STEP = 3000 // ms each country is shown
const HOLD = 6000 // after a click, how long the chosen country stays

export default function GlobalPage() {
  usePageTitle('Global')
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const mapRef = useRef(null)
  const seen = useInView(mapRef, { once: true, margin: '0px 0px -10% 0px' })
  const onScreen = useInView(mapRef, { margin: '0px 0px -20% 0px' })
  const holdUntil = useRef(0)
  const loc = LOCATIONS[active]
  // (the WhatsApp icon drawn in the picture was taken out of the image — asked for:
  // the icon at the right — so the site's own floating button shows as on every page)

  // the tour: on to the next country every few seconds while the Earth is on screen
  useEffect(() => {
    if (reduce || !onScreen) return
    // after a click the chosen country stays longer, then the tour carries on
    const wait = Math.max(STEP, holdUntil.current - Date.now())
    const t = setTimeout(() => setActive((a) => (a + 1) % LOCATIONS.length), wait)
    return () => clearTimeout(t)
  }, [active, onScreen, reduce])

  const pick = (i) => {
    holdUntil.current = Date.now() + HOLD
    setActive(i)
  }

  return (
    <div className="pg pg-global">
      {/* ------------------------------------------------------------ header */}
      {/* (2026-12-05, asked for: styled like the other pages, with the office-wall
          picture behind it) the same header as the Services, Projects and
          Engineering pages: label, heading, line, two buttons and the countries as
          a card with their flags, over the office-wall picture with its printed
          words taken off the marble (global-hero-clean.webp). (Before: the picture
          with the words in it, global-hero-desktop / -mobile.webp.) */}
      <ServicesHero
        variant="projects"
        label="International footprint"
        title="Global Project"
        accent="Presence"
        intro={`Ferro alloy and furnace projects for clients in ${LOCATIONS.length} countries, delivered from our base in Visakhapatnam, India.`}
        image="/images/global/global-hero-clean.webp"
        imageAlt="R TECHH Prowess Private Limited — a world map on the head office wall"
        focus="60% 42%"
        focusPhone="4% 50%"
        stats={[]}
        places={LOCATIONS.map((l) => ({ name: l.country.replace(/ \(Dubai\)$/, ''), flag: (COUNTRY_CODE[l.country] || '').toLowerCase() }))}
        primary="Explore the Globe"
        listId="global-earth"
        secondary={{ label: 'View Projects', to: '/projects' }}
      />

      {/* ------------------------------------------------------- the 3D Earth */}
      <section id="global-earth" className="glx-dir glx-earth" aria-label="Project countries on a 3D Earth">
        <div className="glx-dir-bg" aria-hidden="true" />
        <div className="frame">
          <div className="glx-map-panel" ref={mapRef}>
            {/* a 3D satellite Earth (falls back to the flat dotted map without 3D) */}
            <Globe3D locations={LOCATIONS} active={active} onPick={pick} seen={seen} reduce={reduce} homeLabel="INDIA (HQ)" />
            <div className="glx-map-foot" aria-live="polite">
              <span className="glx-map-code">{COUNTRY_CODE[loc.country]}</span>
              <span className="glx-map-name">{loc.country}</span>
            </div>
          </div>
        </div>
      </section>

      <EnquiryBand secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}
