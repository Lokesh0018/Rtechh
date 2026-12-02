import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { projectPhoto } from '../../data/related.js'
import './ProjectsGrid.css'

/* Projects page: made like the client's example (asked for: an industrial
   portfolio page). The headings in a row on the left (no "All": asked for), in
   small bold type, the chosen one orange-red. Under them a three-column grid on white: each
   project a nearly square photo with slightly rounded corners, its name in bold,
   one grey line (product · capacity · place) and a small "More details" link;
   pointing at a card turns its name and link orange. A heading shows all its
   projects in the grid (asked for: no page numbers, the photos below). (Earlier
   layouts: the sliding rows in ProjectRows.jsx.) */

// the headings: furnace (MVA) projects by their main alloy, then the other plants
export const GROUPS = [
  { id: 'simn', title: 'Silico Manganese' },
  { id: 'fecr', title: 'Ferro Chrome' },
  { id: 'fesi', title: 'Ferro Silicon' },
  { id: 'other', title: 'Other Plants' },
]
export function groupOf(p) {
  if (!/MVA/.test(p.capacity)) return 'other'
  const first = p.product.split('/')[0].trim()
  return first === 'FeCr' ? 'fecr' : first === 'FeSi' ? 'fesi' : first === 'SiMn' || first === 'FeMn' ? 'simn' : 'other'
}

/* "M/s. SHREE BHOLEY ALLOYS PVT LTD" → "Shree Bholey Alloys Pvt Ltd"; short forms
   (LLC, DMCC, initials such as D.V. or M/S SGX) stay in capitals */
const KEEP = new Set(['LLC', 'DMCC', 'SGX', 'MB', 'AVC', 'UAE'])
export function projectName(client) {
  return client
    .replace(/^M\/s\.?\s*/i, '')
    .split(' ')
    .map((w) => (KEEP.has(w) || w.includes('.') || w.length === 1 || w === '&' ? w : w.charAt(0) + w.slice(1).toLowerCase()))
    .join(' ')
}

export default function ProjectsGrid({ projects }) {
  const reduce = useReducedMotion()
  const groups = GROUPS.map((g) => ({ ...g, list: projects.filter((p) => groupOf(p) === g.id) })).filter((g) => g.list.length)
  // (the "All" heading was removed: asked for; the first heading opens)
  const tabs = groups
  const [pick, setPick] = useState(groups[0]?.id)
  const active = tabs.find((t) => t.id === pick) || tabs[0]
  if (!active) return null
  const shown = active.list
  const choose = (id) => setPick(id)

  return (
    <div className="pjg">
      <div className="pjg-in">
        {/* the headings: small bold words in a row, the chosen one orange-red */}
        <nav className="pjg-tabs" aria-label="Project headings">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`pjg-tab${t.id === active.id ? ' is-on' : ''}`}
              aria-pressed={t.id === active.id}
              onClick={() => choose(t.id)}
            >
              {t.title}
            </button>
          ))}
        </nav>

        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={active.id}
            className="pjg-grid"
            aria-live="polite"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {shown.map((p) => {
              const src = projectPhoto(p).src
              return (
                <li key={p.id}>
                  <Link to={`/projects/${p.id}`} className="pjg-card">
                    <span className="pjg-photo">
                      {src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <span className="prj-plain" aria-hidden="true" />}
                    </span>
                    <span className="pjg-name">{projectName(p.client)}</span>
                    <span className="pjg-meta">
                      {p.product} · {p.capacity} · {p.location}
                    </span>
                    <span className="pjg-more-link">More details</span>
                  </Link>
                </li>
              )
            })}
          </motion.ul>
        </AnimatePresence>

        {/* (the folded "Image credits" list was removed: asked for; the credits are
            still in WEB_PHOTOS in data/related.js) */}
      </div>
    </div>
  )
}
