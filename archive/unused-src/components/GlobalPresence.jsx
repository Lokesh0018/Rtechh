import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useRef, useState } from 'react'
import Counter from './Counter.jsx'
import { COUNTRY_CODE } from './ProjectsHero.jsx'
import { EASE, Label, Reveal } from './Reveal.jsx'
import SplitHeading from './SplitHeading.jsx'
import WorldMap from './WorldMap.jsx'
import './globalPresence.css'

/* International footprint on the Projects page: the world map with one country at a
   time shown in the dossier; it moves on by itself until the visitor picks one. */

const STEP = 4.5 // seconds per country

export default function GlobalPresence({ locations, text, onShowCountry }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '0px 0px -25% 0px' })
  const seen = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const [active, setActive] = useState(0)
  const [hover, setHover] = useState(false)
  const [pinned, setPinned] = useState(false)
  const playing = inView && !hover && !pinned && !reduce
  const n = locations.length
  const regions = new Set(locations.map((l) => l.region)).size
  const loc = locations[active]
  const pick = (i) => {
    setActive(i)
    setPinned(true)
  }

  return (
    <section id="global-presence" className="gpx" ref={ref} aria-labelledby="gpx-h">
      <div className="gpx-bg" aria-hidden="true" />
      <div className="frame">
        <div className="gpx-head">
          <div>
            <Label>INTERNATIONAL FOOTPRINT</Label>
            <div id="gpx-h">
              <SplitHeading text="GLOBAL PROJECT PRESENCE" className="gpx-title" accentLast={1} />
            </div>
            <Reveal as="p" className="gpx-text">
              {text}
            </Reveal>
          </div>
          <dl className="gpx-stats">
            <div>
              <dd>
                <Counter to={n} duration={1.2} />
              </dd>
              <dt>COUNTRIES</dt>
            </div>
            <div>
              <dd>
                <Counter to={regions} duration={1.2} />
              </dd>
              <dt>REGIONS</dt>
            </div>
          </dl>
        </div>

        <div className="gpx-body" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          {/* map */}
          <div className="gpx-map-wrap">
            <WorldMap locations={locations} active={active} onPick={pick} seen={seen} reduce={reduce} />
            <p className="gpx-map-note">
              <span className="gpx-home-dot" aria-hidden="true" /> VISAKHAPATNAM, INDIA
            </p>
          </div>

          {/* dossier + country list */}
          <div className="gpx-side">
            <div className="gpx-dossier" aria-live="polite">
              <span className="gpx-dossier-mark" aria-hidden="true" />
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={loc.country}
                  initial={reduce ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <p className="gpx-d-region">REGION · {loc.region.toUpperCase()}</p>
                  <div className="gpx-d-head">
                    <span className="gpx-d-code">{COUNTRY_CODE[loc.country]}</span>
                    <h3 className="gpx-d-name">{loc.country}</h3>
                  </div>
                  <p className="gpx-d-count">{loc.projectsCount}</p>
                  <p className="gpx-d-label">NOTABLE EXECUTIONS</p>
                  <ul className="gpx-d-list">
                    {loc.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                  <button type="button" className="gpx-d-go" onClick={() => onShowCountry(loc.country)}>
                    VIEW PROJECT EXPERIENCE <ArrowRight size={15} aria-hidden="true" />
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>

            <ol className="gpx-list">
              {locations.map((l, i) => (
                <li key={l.country}>
                  <button type="button" className={`gpx-item ${i === active ? 'is-on' : ''}`} onClick={() => pick(i)} aria-pressed={i === active}>
                    <span className="gpx-item-code">{COUNTRY_CODE[l.country]}</span>
                    <span className="gpx-item-name">{l.country.replace(' (Dubai)', '')}</span>
                    {i === active && !reduce && !pinned && (
                      <span
                        key={`bar-${active}`}
                        className="gpx-item-bar"
                        style={{ animationDuration: `${STEP}s`, animationPlayState: playing ? 'running' : 'paused' }}
                        onAnimationEnd={() => setActive((a) => (a + 1) % n)}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
