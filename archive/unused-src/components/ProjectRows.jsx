import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PROJECTS } from '../data/projects.js'
import { projectPhoto, WEB_PHOTOS } from '../data/related.js'
import { EASE } from './Reveal.jsx'
import '../pages/servicesRow.css'
import './projectRows.css'

/* Projects page: the projects in four groups, each a sliding row of photo cards
   exactly like the Services page cards (same card, same slide) — a tag at the top
   (the product), the capacity, the client and the place, and a white "View
   Project" pill. Each row slides by on its own (alternately leftwards and
   rightwards), looping, and pauses while pointed at. Every card's photo matches
   the project (see projectPhoto); plants with no matching photograph show plain
   dark steel. For reduced motion the rows stand still and can be scrolled. */

// the four groups: furnace (MVA) projects by their main alloy, then the other plants
const GROUPS = [
  { id: 'simn', title: 'Silico Manganese', sub: 'SiMn / FeMn' },
  { id: 'fecr', title: 'Ferro Chrome', sub: 'FeCr' },
  { id: 'fesi', title: 'Ferro Silicon', sub: 'FeSi' },
  { id: 'other', title: 'Other Plants', sub: 'Sinter · Briquetting · Metal Recovery · Mills · Carbon Paste' },
]
function groupOf(p) {
  if (!/MVA/.test(p.capacity)) return 'other'
  const first = p.product.split('/')[0].trim()
  return first === 'FeCr' ? 'fecr' : first === 'FeSi' ? 'fesi' : first === 'SiMn' || first === 'FeMn' ? 'simn' : 'other'
}
const SECS_PER_CARD = 6 // every row moves at the same pace, whatever its length

export default function ProjectRows({ projects }) {
  const reduce = useReducedMotion()
  const groups = GROUPS.map((g) => ({ ...g, list: projects.filter((p) => groupOf(p) === g.id) })).filter((g) => g.list.length)

  // one card; each row shows its projects twice in a row so the slide loops seamlessly
  const card = (p, copy) => {
    const src = projectPhoto(p).src
    return (
      <li key={`${copy}-${p.id}`} className="sv-slide" aria-hidden={copy ? 'true' : undefined}>
        <Link to={`/projects/${p.id}`} className="sv-tile" aria-label={`${p.capacity}, ${p.client}, ${p.location}: view project`} tabIndex={copy ? -1 : undefined}>
          {src ? <img src={src} alt="" loading="lazy" /> : <span className="prj-plain" aria-hidden="true" />}
          <span className="sv-tile-shade" aria-hidden="true" />
          {p.product && <span className="sv-tile-tag">{p.product}</span>}
          <span className="sv-tile-body">
            <span className="sv-tile-title">{p.capacity}</span>
            <span className="sv-tile-text">{p.client}</span>
            <span className="prw-place">
              <MapPin size={13} aria-hidden="true" />
              {p.location}
            </span>
            <span className="sv-tile-btn">
              View Project
              <span className="sv-tile-go" aria-hidden="true">
                <ArrowUpRight size={15} strokeWidth={2.2} />
              </span>
            </span>
          </span>
        </Link>
      </li>
    )
  }

  return (
    <div className="prw">
      {groups.map((g, gi) => (
        <section key={g.id} className="prw-group" aria-label={`${g.title} projects`}>
          <div className="frame prw-head">
            <h2 className="prw-title">
              {g.title} <span>{g.sub}</span>
            </h2>
            <p className="prw-count">
              {g.list.length} {g.list.length === 1 ? 'project' : 'projects'}
            </p>
          </div>
          <motion.div
            className="sv-row prw-row"
            initial={reduce ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <ul
              className={`sv-track${reduce ? ' is-still' : ''}${gi % 2 ? ' is-reverse' : ''}`}
              style={{ animationDuration: `${g.list.length * SECS_PER_CARD}s` }}
            >
              {g.list.map((p) => card(p, 0))}
              {!reduce && g.list.map((p) => card(p, 1))}
            </ul>
          </motion.div>
        </section>
      ))}

      {/* the credits the free licences of the Wikimedia Commons photos ask for,
          folded away under one small link */}
      <div className="frame">
        <details className="prw-credits">
          <summary>Image credits</summary>
          <ul>
            {Object.entries(WEB_PHOTOS).map(([id, c]) => (
              <li key={id}>
                {PROJECTS.find((p) => p.id === id)?.capacity} — {c.subject}:{' '}
                <a href={c.url} target="_blank" rel="noopener noreferrer">
                  {c.author}, {c.license}, Wikimedia Commons
                </a>
              </li>
            ))}
            <li>All other photographs: R TECHH.</li>
          </ul>
        </details>
      </div>
    </div>
  )
}
