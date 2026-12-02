import { motion } from 'framer-motion'
import { COUNTRY_CODE } from './ProjectsHero.jsx'
import { EASE } from './Reveal.jsx'
import './globalPresence.css'

/* Dotted world map (public/images/global/world-dots.svg, an equirectangular crop) with the
   countries from the source records pinned at their real coordinates and arcs drawn
   out from Visakhapatnam. Shared by the Projects and Global pages. */

export const MAP = { lng0: -5, lat0: 54, w: 134, h: 84 } // must match world-dots.svg
const pos = (l) => ({ x: l.lng - MAP.lng0, y: MAP.lat0 - l.lat })

export default function WorldMap({ locations, active, onPick, seen, reduce, homeLabel }) {
  const home = locations.find((l) => l.country === 'India') || locations[0]
  const H = pos(home)

  // arc from home to a country, bowed upward on the map
  const arc = (l) => {
    const P = pos(l)
    const dx = P.x - H.x
    const dy = P.y - H.y
    const d = Math.hypot(dx, dy) || 1
    let nx = -dy / d
    let ny = dx / d
    if (ny > 0) {
      nx = -nx
      ny = -ny
    }
    const k = d * 0.3
    const cx = (H.x + P.x) / 2 + nx * k
    const cy = (H.y + P.y) / 2 + ny * k
    return `M${H.x.toFixed(2)} ${H.y.toFixed(2)}Q${cx.toFixed(2)} ${cy.toFixed(2)} ${P.x.toFixed(2)} ${P.y.toFixed(2)}`
  }

  return (
    <div className="gpx-map">
      <img className="gpx-dots" src="/images/global/world-dots.svg" alt="" aria-hidden="true" draggable="false" />
      {!reduce && <span className="gpx-scan" aria-hidden="true" />}
      <svg className="gpx-arcs" viewBox={`0 0 ${MAP.w} ${MAP.h}`} aria-hidden="true">
        {locations.map((l, i) =>
          l === home ? null : (
            <g key={l.country} className={`gpx-route ${i === active ? 'is-on' : ''}`}>
              <motion.path
                d={arc(l)}
                className="gpx-arc"
                initial={reduce ? false : { pathLength: 0 }}
                animate={seen || reduce ? { pathLength: 1 } : { pathLength: 0 }}
                transition={{ duration: 1.4, ease: EASE, delay: 0.3 + i * 0.14 }}
              />
              {i === active && !reduce && <path d={arc(l)} className="gpx-comet" pathLength="1" />}
            </g>
          ),
        )}
      </svg>
      {locations.map((l, i) => {
        const P = pos(l)
        const isHome = l === home
        return (
          <button
            key={l.country}
            type="button"
            className={`gpx-pin ${isHome ? 'is-home' : ''} ${i === active ? 'is-on' : ''}`}
            style={{ left: `${(P.x / MAP.w) * 100}%`, top: `${(P.y / MAP.h) * 100}%`, '--i': i }}
            onClick={() => onPick(i)}
            aria-label={`${l.country}: ${l.projectsCount}`}
            aria-pressed={i === active}
          >
            <span className="gpx-pin-dot" aria-hidden="true" />
            <span className="gpx-pin-label" aria-hidden="true">
              {isHome && homeLabel ? homeLabel : COUNTRY_CODE[l.country]}
            </span>
          </button>
        )
      })}
    </div>
  )
}
