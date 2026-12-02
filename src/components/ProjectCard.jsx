import { motion } from 'framer-motion'
import { ArrowRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import '../sections/projects.css'
import Counter from './Counter.jsx'
import { EASE } from './Reveal.jsx'
import Tilt from './Tilt.jsx'

/* Shared project "dossier" card (home featured projects, service pages, projects page).
   p = { status, type, alloy, capacity, client, location, scope }; `to` is the details link. */

/* "4 × 18.00 MVA" → 4 furnaces of 18.00 MVA each */
export function parseCapacity(text = '') {
  const m = /^(\d+)\s*×\s*([\d.]+)\s*MVA$/i.exec(text.trim())
  return m ? { units: Number(m[1]), mva: Number(m[2]), decimals: (m[2].split('.')[1] || '').length } : null
}

/* one small furnace per unit: shell, roof and three electrodes */
export function FurnaceGlyph() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path className="fp-f-elec" d="M8 2v8M12 2v8M16 2v8" />
      <path className="fp-f-roof" d="M4.5 10h15l-1.5 2.5h-12z" />
      <path className="fp-f-shell" d="M6 12.5h12v7.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 20z" />
      <path className="fp-f-melt" d="M7.5 17.5h9v2.2a.8.8 0 0 1-.8.8H8.3a.8.8 0 0 1-.8-.8z" />
    </svg>
  )
}

export default function ProjectCard({ p, i = 0, reduce, to, linkLabel = 'VIEW DETAILS' }) {
  const cap = parseCapacity(p.capacity)
  const delay = (i % 3) * 0.1 + Math.floor(i / 3) * 0.12
  return (
    <motion.li
      className="fp-cell"
      initial={reduce ? false : { opacity: 0, y: 40, rotateX: 18 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      <Tilt as="article" className="fp-card" max={3}>
        <span className="fp-edge" aria-hidden="true" />
        <span className="fp-fill" aria-hidden="true" />

        {/* (the status name — ongoing / upcoming / commissioned — was taken off the
            cards on request; the kind of work stays) */}
        <div className="fp-top">
          <p className="fp-status">{p.type && <span className="fp-type">{p.type}</span>}</p>
          {p.alloy && <span className="fp-alloy">{p.alloy}</span>}
        </div>

        <div className="fp-cap-row">
          <p className="fp-capacity" aria-label={p.capacity}>
            {cap ? (
              <span aria-hidden="true">
                {cap.units} <span className="fp-x">×</span> <Counter to={cap.mva} decimals={cap.decimals} duration={1.6} />
                <span className="fp-unit">MVA</span>
              </span>
            ) : (
              p.capacity
            )}
          </p>

          {/* one furnace per unit, lighting up in turn */}
          {cap && (
            <div className="fp-units" aria-hidden="true" title={`${cap.units} ${cap.units > 1 ? 'furnaces' : 'furnace'}`}>
              {Array.from({ length: Math.min(cap.units, 6) }, (_, k) => (
                <motion.span
                  key={k}
                  className="fp-unit-glyph"
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, ease: EASE, delay: delay + 0.5 + k * 0.18 }}
                  style={{ '--d': `${(delay + 0.8 + k * 0.18).toFixed(2)}s` }}
                >
                  <FurnaceGlyph />
                </motion.span>
              ))}
            </div>
          )}
        </div>

        <h3 className="fp-client">{p.client}</h3>
        <p className="fp-location">
          <MapPin size={13} aria-hidden="true" />
          {p.location}
        </p>
        <div className="fp-foot">
          <p className="fp-scope">{p.scope}</p>
          <Link to={to} className="fp-link" aria-label={`${linkLabel}: ${p.client}`} title={linkLabel}>
            <span className="fp-link-arrow">
              <ArrowRight size={13} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </Tilt>
    </motion.li>
  )
}
