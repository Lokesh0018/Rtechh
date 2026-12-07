import { m as motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight, Building2, ChevronLeft, ChevronRight, MapPin } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { COUNTRY_CODE } from '../../data/countries.js'
import { EASE } from '../../components/ui/Reveal.jsx'
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js'
import GlobalFootprintDots from './GlobalFootprintDots.jsx'
import './GlobalFootprint.css'
import Img from '../../components/ui/Img.jsx'

/* Global page: where we work (2026-12-05, asked for: in place of the 3D Earth, a new
   design). A light section: a heading, then one card. Left: a dotted map of Europe,
   Africa and Asia (footprint-dots.svg, made from the office-wall picture's map, so
   the pins below use its projection) with a pin on each project country and a route
   from the head office in Visakhapatnam; under it the eight countries as tabs.
   Right: the chosen country — flag, name, region and its key projects from the
   records, with the way on to the Projects page. The countries come round one after
   another every few seconds while the card is on screen (asked for, 2026-12-07);
   a country the visitor picks stays a little longer before the round carries on,
   and it rests while keyboard focus is inside the card. (Before: it stopped on hover
   — nearly always, the card is large — and for good after one pick.) */

// the dotted map: this part (in px) of the 2872 × 1401 office-wall picture
const MAP = { x: 1479, y: 618, w: 362, h: 222 }
const toMap = (lat, lng) => {
  const m = 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * ((lat * Math.PI) / 180)))
  return { x: 1070 + (lng + 180) * 2.525 - MAP.x, y: 770.3 - 152.3 * m - MAP.y }
}
const TOUR_MS = 4500 // each country in turn
const HOLD_MS = 12000 // after a pick, the chosen country stays this long

const short = (name) => name.replace('United Arab Emirates (Dubai)', 'UAE')
const flagOf = (name) => `/images/flags/${(COUNTRY_CODE[name] || '').toLowerCase()}.svg`
// "M/s. BULK ORE LIMITED (2 × 21.00 MVA SiMn Complete EPC)" → name + what was built
const KEEP = new Set(['LLC', 'DMCC', 'FACOR', 'EPC'])
const tidy = (s) =>
  s
    .replace(/^M\/s\.?\s*/i, '')
    .split(' ')
    .map((w) => (KEEP.has(w) || w.includes('.') || w.length <= 1 || w !== w.toUpperCase() ? w : w.charAt(0) + w.slice(1).toLowerCase()))
    .join(' ')
const splitHighlight = (h) => {
  const m = /^(.*?)\s*\((.*)\)\s*$/.exec(h)
  return m ? { name: tidy(m[1]), spec: m[2] } : { name: tidy(h), spec: null }
}

export default function GlobalFootprint({ id, locations }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  usePauseOffscreen(ref)
  const inView = useInView(ref, { amount: 0.35 })
  const homeIdx = Math.max(0, locations.findIndex((l) => l.country === 'India'))
  const [active, setActive] = useState(homeIdx)
  const holdUntil = useRef(0) // after a pick: no change before this time
  const [focusIn, setFocusIn] = useState(false) // keyboard focus inside the card
  const pts = locations.map((l) => toMap(l.lat, l.lng))
  const home = pts[homeIdx]
  const regions = [...new Set(locations.map((l) => l.region))]

  // the round: next country every TOUR_MS (longer right after a pick)
  useEffect(() => {
    if (reduce || !inView || focusIn) return
    const wait = Math.max(TOUR_MS, holdUntil.current - Date.now())
    const t = setTimeout(() => setActive((a) => (a + 1) % locations.length), wait)
    return () => clearTimeout(t)
  }, [active, inView, focusIn, reduce, locations.length])

  const pick = (i) => {
    holdUntil.current = Date.now() + HOLD_MS
    setActive(i)
  }
  // each route: from the head office, bowing northwards (as flight paths on a flat
  // map do), the bow in proportion to the distance
  const routes = pts.map((p, i) => {
    if (i === homeIdx) return null
    const dx = p.x - home.x
    const dy = p.y - home.y
    const len = Math.hypot(dx, dy)
    let nx = -dy / len
    let ny = dx / len
    if (ny > 0) {
      nx = -nx
      ny = -ny
    }
    const bow = Math.min(len * 0.28, 46)
    const cx = home.x + dx / 2 + nx * bow
    const cy = home.y + dy / 2 + ny * bow
    return { i, d: `M${home.x.toFixed(1)},${home.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}` }
  })
  const step = (d) => pick((active + d + locations.length) % locations.length)
  const pct = (p) => ({ left: `${(p.x / MAP.w) * 100}%`, top: `${(p.y / MAP.h) * 100}%` })

  return (
    <section id={id} ref={ref} className="gfp" aria-labelledby="gfp-title">
      <div className="frame">
        <motion.div
          className="gfp-head"
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <p className="gfp-label">
            <span aria-hidden="true" />
            Where we work
          </p>
          <h2 id="gfp-title" className="gfp-title">
            One team, <span>{locations.length} countries</span>
          </h2>
          <p className="gfp-text">
            From our head office in Visakhapatnam we design, supply and build ferro alloy plants across {regions.join(', ').replace(/, ([^,]*)$/, ' and $1')}.
          </p>
        </motion.div>

        <motion.div
          className="gfp-card"
          onFocus={(e) => e.target.matches(':focus-visible') && setFocusIn(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocusIn(false)}
          initial={reduce ? false : { opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.1 }}
        >
          {/* ------------------------------------------------------ the map */}
          <div className="gfp-mapside">
            <div className="gfp-map">
              {/* the dots: they move away from the cursor and ripple (a canvas) */}
              <GlobalFootprintDots home={home} pick={active !== homeIdx ? pts[active] : null} pickKey={active} reduce={reduce} />
              <svg className="gfp-routes" viewBox={`0 0 ${MAP.w} ${MAP.h}`} aria-hidden="true">
                {routes.map((r) =>
                  r ? (
                    <g key={r.i} className={`gfp-route${active === r.i ? ' is-on' : ''}`}>
                      <path d={r.d} className="gfp-route-line" />
                      {active === r.i && (
                        <>
                          <path key={`d${active}`} d={r.d} className="gfp-route-draw" pathLength="100" />
                          {!reduce && (
                            <circle key={`h${active}`} r="2.4" className="gfp-route-head">
                              <animateMotion dur="1.1s" fill="freeze" path={r.d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.5 0 0.3 1" />
                            </circle>
                          )}
                        </>
                      )}
                    </g>
                  ) : null,
                )}
              </svg>
              {pts.map((p, i) => (
                <button
                  key={locations[i].country}
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  className={`gfp-pin${i === homeIdx ? ' is-home' : ''}${active === i ? ' is-on' : ''}`}
                  style={pct(p)}
                  onClick={() => pick(i)}
                >
                  <span className="gfp-pin-dot" />
                  <span className="gfp-pin-name">{i === homeIdx ? 'Visakhapatnam' : short(locations[i].country)}</span>
                </button>
              ))}
              <p className="gfp-legend" aria-hidden="true">
                <span className="is-home" /> Head office
                <span /> Project country
              </p>
            </div>

            <div className="gfp-tabs" role="tablist" aria-label="Project countries">
              {locations.map((l, i) => (
                <button
                  key={l.country}
                  type="button"
                  role="tab"
                  aria-selected={active === i}
                  aria-controls="gfp-panel"
                  className={`gfp-tab${active === i ? ' is-on' : ''}`}
                  onClick={() => pick(i)}
                >
                  <Img src={flagOf(l.country)} alt="" loading="lazy" decoding="async" />
                  {short(l.country)}
                </button>
              ))}
            </div>
          </div>

          {/* ---------------------------------------------- the chosen country */}
          <div id="gfp-panel" className="gfp-panel" role="tabpanel" aria-live="polite">
            {/* every country's panel sits in the same place and only the chosen one
                shows, so the panel is always as tall as the longest one and nothing
                below it jumps as the countries change (asked for: on phones the
                card grew and shrank, e.g. for Zambia) */}
            <div className="gfp-stack">
              {locations.map((l, i) => (
                <div key={l.country} className={`gfp-panel-in${active === i ? ' is-on' : ''}`} aria-hidden={active !== i} inert={active !== i ? true : undefined}>
                  <div className="gfp-country">
                    <span className="gfp-flag">
                      <Img src={flagOf(l.country)} alt="" loading="lazy" decoding="async" />
                    </span>
                    <div>
                      <p className="gfp-region">
                        <MapPin size={13} aria-hidden="true" />
                        {l.region}
                      </p>
                      <h3>{l.country}</h3>
                    </div>
                    {i === homeIdx && (
                      <span className="gfp-hq">
                        <Building2 size={13} aria-hidden="true" />
                        Head office
                      </span>
                    )}
                  </div>

                  <p className="gfp-sub">Key projects</p>
                  <ul className="gfp-list">
                    {l.highlights.map((h) => {
                      const { name, spec } = splitHighlight(h)
                      return (
                        <li key={h}>
                          <span className="gfp-bullet" aria-hidden="true" />
                          <div>
                            <b>{name}</b>
                            {spec && <em>{spec}</em>}
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>

            <div className="gfp-foot">
              <div className="gfp-steps">
                <button type="button" onClick={() => step(-1)} aria-label="Previous country">
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <span aria-hidden="true">
                  <b>{String(active + 1).padStart(2, '0')}</b> / {String(locations.length).padStart(2, '0')}
                </span>
                <button type="button" onClick={() => step(1)} aria-label="Next country">
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
              <Link to="/projects" className="gfp-more">
                All projects
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
