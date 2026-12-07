import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Gauge, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { projectPhoto } from '../../data/related.js'
import './ProjectsGrid.css'
import Img from '../../components/ui/Img.jsx'

/* Projects page: made like the client's example (asked for: an industrial
   portfolio page). The headings in a row on the left (no "All": asked for), in
   small bold type, the chosen one orange-red. Under them a three-column grid on white: each
   project a nearly square photo with slightly rounded corners, its name in bold,
   one grey line (product · capacity · place) and a small "More details" link;
   pointing at a card turns its name and link orange. A heading shows all its
   projects in the grid (asked for: no page numbers, the photos below). (Earlier
   layouts: the sliding rows in ProjectRows.jsx.)
   2026-12-04 (asked for: improve the styling): in the site's navy / blue / orange
   on a light ground — a small heading block (label, title, the record and country
   counts), the headings as a pill switcher with each group's count, and each
   project a white rounded card: the photo with the product as an orange tag, the
   name, the capacity and the place with small icons, and "View project" with an
   arrow; pointing at a card lifts it, eases the photo in and draws an orange line
   along its top. The cards come in one after another. A card opens its project in
   a window over the page (ProjectModal.jsx), in place of the separate page. */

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
  const [params] = useSearchParams()
  // a card opens its project in a window over this page (?project=…)
  const openLink = (id) => {
    const next = new URLSearchParams(params)
    next.set('project', id)
    return `?${next.toString()}`
  }
  const [pick, setPick] = useState(groups[0]?.id)
  const active = tabs.find((t) => t.id === pick) || tabs[0]
  if (!active) return null
  const shown = active.list
  const choose = (id) => setPick(id)

  const countries = new Set(projects.map((p) => p.country)).size

  return (
    <div className="pjg">
      <div className="pjg-in">
        <div className="pjg-head">
          <div>
            <p className="pjg-label">
              <span aria-hidden="true" />
              Project register
            </p>
            <h2 className="pjg-title">
              Our <span>Projects</span>
            </h2>
          </div>
          <p className="pjg-count">
            <strong>{projects.length}</strong> project records across <strong>{countries}</strong> {countries === 1 ? 'country' : 'countries'}
          </p>
        </div>

        {/* the headings as a pill switcher, each with its count */}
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
              <span className="pjg-tab-n">{t.list.length}</span>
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
            {shown.map((p, i) => {
              const src = projectPhoto(p).src
              return (
                <motion.li
                  key={p.id}
                  initial={reduce ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: 'easeOut', delay: Math.min(i, 9) * 0.04 }}
                >
                  <Link to={openLink(p.id)} state={{ fromCard: true }} preventScrollReset className="pjg-card" aria-haspopup="dialog">
                    <span className="pjg-photo">
                      {src ? <Img src={src} alt="" loading="lazy" decoding="async" /> : <span className="prj-plain" aria-hidden="true" />}
                      {p.product && <span className="pjg-tag">{p.product}</span>}
                    </span>
                    <span className="pjg-body">
                      <span className="pjg-name">{projectName(p.client)}</span>
                      <span className="pjg-facts">
                        <span>
                          <Gauge size={14} aria-hidden="true" />
                          {p.capacity}
                        </span>
                        <span>
                          <MapPin size={14} aria-hidden="true" />
                          {p.location}
                        </span>
                      </span>
                      <span className="pjg-more-link">
                        View project
                        <ArrowRight size={15} aria-hidden="true" />
                      </span>
                    </span>
                  </Link>
                </motion.li>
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
