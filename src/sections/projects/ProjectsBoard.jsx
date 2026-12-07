import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, MapPin, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { projectPhoto } from '../../data/related.js'
import ProjectsGrid from './ProjectsGrid.jsx'
import { EASE } from '../../components/ui/Reveal.jsx'
import './ProjectsBoard.css'
import Img from '../../components/ui/Img.jsx'

/* Projects page register: the records in four groups, each a sliding row of photo
   cards like the Services page (ProjectRows.jsx). (Filtering by status, product or
   text still works from the URL, e.g. menu links.) The larger photo card
   (ProjectPhotoCard) is used for "Related projects" on each project's page. */

export const STATUS = [
  { id: 'all', label: 'ALL' },
  { id: 'ongoing', label: 'ONGOING' },
  { id: 'upcoming', label: 'UPCOMING' },
  { id: 'commissioned', label: 'COMMISSIONED' },
]
// product groups, built from the product field of the source records
export const ALLOYS = [
  { id: 'all', label: 'ALL', test: () => true },
  { id: 'FeCr', label: 'FeCr', test: (p) => /FeCr/.test(p) },
  { id: 'SiMn', label: 'SiMn', test: (p) => /SiMn/.test(p) },
  { id: 'FeMn', label: 'FeMn', test: (p) => /FeMn|Mn Alloys/.test(p) },
  { id: 'FeSi', label: 'FeSi', test: (p) => /FeSi/.test(p) },
  { id: 'other', label: 'OTHER', test: (p) => !/FeCr|SiMn|FeMn|FeSi|Mn Alloys/.test(p) },
]

/* one project as a plain card: alloy, capacity, client, place, scope (the status
   name — ongoing / upcoming / commissioned — was taken off the cards on request).
   Also used for "Related projects" on each project's page. */
export function RegisterCard({ p }) {
  return (
    <Link to={`/projects?project=${p.id}`} className={`prc is-${p.status}`}>
      {p.product && (
        <span className="prc-top">
          <span className="prc-alloy">{p.product}</span>
        </span>
      )}
      <span className="prc-cap">{p.capacity}</span>
      <span className="prc-client">{p.client}</span>
      <span className="prc-place">
        <MapPin size={13} aria-hidden="true" />
        {p.location}
      </span>
      <span className="prc-scope">{p.scope}</span>
    </Link>
  )
}

/* one project as a photo card, like the Services page cards: a photo filling the
   card (the project's own, or a representative R TECHH photo of the same kind of
   work), the product as a small tag, and at the bottom the capacity, client, place
   and a "View Project" pill.
   When it comes on screen the photo is revealed from the left — like a curtain
   drawn aside — while the picture glides in from the left and settles; the words
   follow from the left. Pointing at a card slowly pans its photo and turns the
   arrow. Still for reduced motion. `delay` staggers cards in the same row. */
export function ProjectPhotoCard({ p, delay = 0 }) {
  const reduce = useReducedMotion()
  const photo = projectPhoto(p)
  const view = { once: true, margin: '0px 0px -8% 0px' }
  return (
    <Link to={`/projects?project=${p.id}`} className="pjc" aria-label={`${p.capacity}, ${p.client}: view project`}>
      <motion.span
        className="pjc-photo"
        aria-hidden="true"
        initial={reduce ? false : { clipPath: 'inset(0% 100% 0% 0%)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={view}
        transition={{ duration: 1.1, ease: EASE, delay }}
      >
        <motion.span
          className="pjc-photo-in"
          initial={reduce ? false : { x: '-10%', scale: 1.12 }}
          whileInView={{ x: '0%', scale: 1 }}
          viewport={view}
          transition={{ duration: 1.5, ease: EASE, delay }}
        >
          {photo.src ? <Img src={photo.src} alt="" loading="lazy" decoding="async" /> : <span className="prj-plain" />}
        </motion.span>
      </motion.span>
      <span className="pjc-shade" aria-hidden="true" />
      {p.product && <span className="pjc-tag">{p.product}</span>}
      <motion.span
        className="pjc-body"
        initial={reduce ? false : { opacity: 0, x: -18 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={view}
        transition={{ duration: 0.8, ease: EASE, delay: delay + 0.35 }}
      >
        <span className="pjc-cap">{p.capacity}</span>
        <span className="pjc-client">{p.client}</span>
        <span className="pjc-place">
          <MapPin size={13} aria-hidden="true" />
          {p.location}
        </span>
        <span className="pjc-btn">
          View Project
          <span className="pjc-go" aria-hidden="true">
            <ArrowUpRight size={15} strokeWidth={2.2} />
          </span>
        </span>
      </motion.span>
    </Link>
  )
}

/* one project as a small, compact card (the Projects page list, made smaller on
   request so all 57 fit without long scrolling): a small square photo, then the
   capacity, the client, and the place with the product; an arrow on the right.
   Cards slide in a little from the left as they come on screen. */
export function ProjectMiniCard({ p, delay = 0 }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className="pjm-wrap"
      initial={reduce ? false : { opacity: 0, x: -16 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: '0px 0px -5% 0px' }}
      transition={{ duration: 0.55, ease: EASE, delay }}
    >
      <Link to={`/projects?project=${p.id}`} className="pjm">
        {projectPhoto(p).src ? <Img className="pjm-thumb" src={projectPhoto(p).src} alt="" loading="lazy" decoding="async" sizes="120px" /> : <span className="pjm-thumb prj-plain" />}
        <span className="pjm-text">
          <span className="pjm-cap">{p.capacity}</span>
          <span className="pjm-client">{p.client}</span>
          <span className="pjm-place">
            <MapPin size={12} aria-hidden="true" />
            <span>
              {p.location}
              {p.product && <span className="pjm-prod"> · {p.product}</span>}
            </span>
          </span>
        </span>
        <span className="pjm-go" aria-hidden="true">
          <ArrowUpRight size={15} strokeWidth={2.2} />
        </span>
      </Link>
    </motion.div>
  )
}

export default function ProjectsBoard({ projects, status, alloy, q, reset }) {
  const term = q.trim().toLowerCase()
  // "Up Coming" shows the ongoing projects (asked for: the records list none as
  // upcoming, so that page used to be empty)
  const byStatus = (p) => status === 'all' || p.status === (status === 'upcoming' ? 'ongoing' : status)
  const alloyTest = (ALLOYS.find((a) => a.id === alloy) || ALLOYS[0]).test
  const byAlloy = (p) => alloyTest(p.product)
  const byText = (p) => !term || `${p.client} ${p.location} ${p.country} ${p.capacity} ${p.product}`.toLowerCase().includes(term)

  const list = projects.filter((p) => byStatus(p) && byAlloy(p) && byText(p))
  const filtered = status !== 'all' || alloy !== 'all' || term

  return (
    <>
      {/* (the filter console — status tabs, search and product chips — was removed
          on request; links from the menu or the map can still open a filtered view,
          shown and cleared in the bar below) */}

      {/* register: the projects in four groups, each a sliding row of photo cards like
          the Services page (asked for in place of the list of small cards —
          ProjectMiniCard, still above — and of the curved 3D rows tried before) */}
      <section id="project-register" className="pjx-list">
        <div className="frame" aria-live="polite">
          {/* the count line only when a menu link has filtered the list (kept simple:
              asked for) */}
          {filtered && (
            <div className="pjx-bar">
              <p className="pjx-result">
                Showing <strong>{list.length}</strong> of {projects.length} project records
                <button type="button" className="pjx-clear" onClick={reset}>
                  Clear filters <X size={13} aria-hidden="true" />
                </button>
              </p>
            </div>
          )}

          {list.length === 0 && (
            <div className="pjx-empty">
              <p className="pjx-empty-title">{status === 'upcoming' ? 'No upcoming projects are listed in the current project record.' : 'No project records match your filter criteria.'}</p>
              <p>Try adjusting your search or filters.</p>
              <button type="button" className="chamfer chamfer-primary" onClick={reset}>
                Reset filters
              </button>
            </div>
          )}
        </div>
        {/* simple headings and a photo grid (asked for, in place of the sliding rows
            of ProjectRows.jsx) */}
        {list.length > 0 && <ProjectsGrid projects={list} />}
      </section>
    </>
  )
}
