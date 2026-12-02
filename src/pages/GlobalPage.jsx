import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import Globe3D from '../sections/global/Globe3D.jsx'
import { COUNTRY_CODE } from '../components/shared/ProjectsHero.jsx'
import { LOCATIONS, PROJECTS } from '../data/projects.js'
import { getLenis } from '../hooks/useLenis.js'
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
// where the clickable parts sit in the header picture (1672 × 941 px): [x, y, w, h]
// (measured on the user's second picture, 2026-11-23: smaller name and map)
const HOT = {
  // (positions in the user's picture; on laptops the words and tags sit 200 px further
  // left in the image — asked for — and these areas follow by CSS: .glx-hot-l)
  home: [70, 284, 62, 28],
  countries: [
    ['India', [72, 625, 126, 45]],
    ['Oman', [201, 625, 121, 45]],
    ['Zambia', [326, 625, 133, 45]],
    ['United Arab Emirates (Dubai)', [463, 625, 111, 45]],
    ['Bhutan', [577, 625, 134, 45]],
    ['Bangladesh', [72, 684, 167, 45]],
    ['Georgia', [243, 684, 141, 45]],
    ['Egypt', [388, 684, 127, 45]],
  ],
}
const hot = ([x, y, w, h]) => ({ left: `${(x / 1672) * 100}%`, top: `${(y / 941) * 100}%`, width: `${(w / 1672) * 100}%`, height: `${(h / 941) * 100}%` })
// projects per country, from the project records
const COUNT = PROJECTS.reduce((m, p) => ((m[p.country] = (m[p.country] || 0) + 1), m), {})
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

  // a country in the header: go down to the Earth and turn it to that country
  const show = (i) => {
    pick(i)
    const el = mapRef.current
    if (!el) return
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(el, { offset: -90, immediate: reduce })
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' })
  }

  return (
    <div className="pg pg-global">
      {/* ------------------------------------------------------------ header */}
      {/* the user's own finished picture, shown whole and unchanged (asked for,
          2026-11-23: heading, line and country tags are part of the picture, so
          nothing is written over it). Its breadcrumb, country tags and WhatsApp icon
          work through invisible hit areas; the heading and line are also here for
          screen readers and search engines (not shown). */}
      <header className="glx-pic">
        <h1 className="sr-only">Global Project Presence</h1>
        <p className="sr-only">{`Ferro alloy and furnace projects for clients in ${LOCATIONS.length} countries, delivered from our base in Visakhapatnam, India.`}</p>
        <div className="glx-pic-box">
          {/* laptops: the image with the words and tags 200 px further left (asked
              for: "desktop view lo left side ki"); smaller screens: where they were */}
          <picture>
            <source media="(min-width: 1200px)" srcSet="/images/global/global-hero-desktop.webp" />
            <img
              className="glx-pic-img"
              src="/images/global/global-hero-mobile.webp"
              alt="R TECHH Prowess Private Limited — a world map on the head office wall, with our project countries"
              width="2872"
              height="1401"
            />
          </picture>
          <div className="glx-pic-frame">
            <Link to="/" className="glx-hot glx-hot-l" style={hot(HOT.home)} aria-label="Home" />
            {HOT.countries.map(([name, box]) => {
              const i = LOCATIONS.findIndex((l) => l.country === name)
              if (i < 0) return null
              const n = COUNT[name] || 0
              return <button key={name} type="button" className="glx-hot glx-hot-l" style={hot(box)} onClick={() => show(i)} aria-label={`${name}: ${n} ${n === 1 ? 'project' : 'projects'} — show on the map`} />
            })}
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------- the 3D Earth */}
      <section className="glx-dir glx-earth" aria-label="Project countries on a 3D Earth">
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
