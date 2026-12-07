import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, Expand, Gauge, MapPin, MessageSquareText, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import Lightbox from '../../components/ui/Lightbox.jsx'
import { PROJECT_PHOTOS, projectPhoto } from '../../data/related.js'
import { getLenis } from '../../hooks/useLenis.js'
import { projectName } from './ProjectsGrid.jsx'
import './ProjectModal.css'
import Img from '../../components/ui/Img.jsx'

/* One project in a window over the Projects page (2026-12-04, asked for: in place of
   the separate project page). Made like the project cards: white, rounded, the
   site's navy / blue / orange. At the top the project's photo with the product as
   an orange tag, the capacity and the client over a soft shade; then the key
   figures as small cards, the project details, the site photos where there are any
   (each opens full size), and at the foot previous / next and "Discuss a similar
   project". Closes with ×, Escape, a click outside or the browser's back button
   (the window is part of the address: ?project=…). Desktop: one fixed size for
   every project — the photo on the left, the details on the right (scrolling
   inside if long, no scrollbar shown), the foot below. The navbar is hidden while
   it is open. Phones: a full-height sheet.
   Every word and figure comes from the project's record. */

// "2 × 15.00 MVA" → furnaces, rating, total; other plants → capacity, product, country
function keyFigures(p) {
  const parts = p.capacity.split(',').map((s) => /^(\d+)\s*×\s*([\d.]+)\s*MVA$/i.exec(s.trim()))
  if (parts.length && parts.every(Boolean)) {
    const units = parts.reduce((n, m) => n + Number(m[1]), 0)
    const total = parts.reduce((n, m) => n + Number(m[1]) * Number(m[2]), 0)
    const decimals = Math.max(...parts.map((m) => (m[2].split('.')[1] || '').length))
    const one = parts.length === 1
    return [
      { label: units === 1 ? 'Furnace' : 'Furnaces', value: String(units) },
      { label: one ? 'Rating' : 'Ratings', value: one ? `${parts[0][2]} MVA` : `${parts.map((m) => m[2]).join(' + ')} MVA` },
      { label: 'Total capacity', value: `${total.toFixed(decimals)} MVA` },
    ]
  }
  return [
    { label: 'Capacity', value: p.capacity },
    { label: 'Country', value: p.country },
  ]
}

export default function ProjectModal({ project: p, list, onClose, onGo }) {
  const reduce = useReducedMotion()
  const [box, setBox] = useState(null)
  const panelRef = useRef(null)
  const closeRef = useRef(null)

  const i = p ? list.findIndex((x) => x.id === p.id) : -1
  const prev = i >= 0 && list.length > 1 ? list[(i - 1 + list.length) % list.length] : null
  const next = i >= 0 && list.length > 1 ? list[(i + 1) % list.length] : null

  // while open, the page behind holds still: locked once on opening, released once
  // on closing (not on every change, so the full-size photo can't undo it)
  const isOpen = Boolean(p)
  useEffect(() => {
    if (!isOpen) return
    const html = document.documentElement
    getLenis()?.stop()
    html.style.overflow = 'hidden'
    html.classList.add('pjw-open') // hides the navbar while the window is up
    return () => {
      html.style.overflow = ''
      html.classList.remove('pjw-open')
      getLenis()?.start()
    }
  }, [isOpen])

  // the full-size photo frees the page when it closes: hold it again
  useEffect(() => {
    if (!isOpen || box !== null) return
    getLenis()?.stop()
    document.documentElement.style.overflow = 'hidden'
  }, [isOpen, box])

  // Escape closes, ← / → move on (the full-size photo handles its own keys)
  useEffect(() => {
    if (!isOpen || box !== null) return
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && next) onGo(next.id)
      else if (e.key === 'ArrowLeft' && prev) onGo(prev.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, box, prev, next, onClose, onGo])

  // a new project: back to the top of the window, focus on the close button
  useEffect(() => {
    if (!p) return
    panelRef.current?.querySelector('.pjw-body')?.scrollTo({ top: 0 })
    panelRef.current?.querySelector('.pjw-content')?.scrollTo({ top: 0 })
    closeRef.current?.focus({ preventScroll: true })
    setBox(null)
  }, [p])

  const cover = p ? projectPhoto(p) : null
  const photos = p ? PROJECT_PHOTOS[p.id] || [] : []
  const details = p
    ? [
        ['Client', p.client],
        ['Scope of work', p.scope],
        ['Location', p.location],
        ['Country', p.country],
        ['Category', p.category],
      ]
    : []

  // drawn straight into the page body, so it sits over the header (the page's own
  // wrapper is animated and would otherwise keep it underneath)
  return createPortal(
    <>
      <AnimatePresence>
        {p && (
          <motion.div
            className="pjw-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.25 }}
            onClick={onClose}
          >
            <motion.div
              ref={panelRef}
              className="pjw"
              role="dialog"
              aria-modal="true"
              aria-labelledby="pjw-title"
              initial={reduce ? false : { opacity: 0, y: 40, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: 24, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <button ref={closeRef} type="button" className="pjw-close" onClick={onClose} aria-label="Close">
                <X size={20} aria-hidden="true" />
              </button>

              {/* the photo, with the product, the capacity and the client */}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={p.id}
                  className="pjw-content"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <header className="pjw-top">
                    {cover?.src ? <Img src={cover.src} alt={cover.alt} sizes="(max-width: 899px) 100vw, 50vw" /> : <span className="prj-plain" aria-hidden="true" />}
                    <span className="pjw-shade" aria-hidden="true" />
                    <div className="pjw-top-in">
                      {p.product && <span className="pjw-tag">{p.product}</span>}
                      <p className="pjw-cap">
                        <Gauge size={18} aria-hidden="true" />
                        {p.capacity}
                      </p>
                      <h2 id="pjw-title" className="pjw-title">
                        {projectName(p.client)}
                      </h2>
                      <p className="pjw-loc">
                        <MapPin size={15} aria-hidden="true" />
                        {p.location}
                      </p>
                    </div>
                  </header>

                  <div className="pjw-body" data-lenis-prevent>
                    <dl className="pjw-figs">
                      {keyFigures(p).map((f) => (
                        <div key={f.label}>
                          <dt>{f.label}</dt>
                          <dd>{f.value}</dd>
                        </div>
                      ))}
                    </dl>

                    <h3 className="pjw-h">Project details</h3>
                    <dl className="pjw-details">
                      {details.map(([k, v]) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>

                    {photos.length > 0 && (
                      <>
                        <h3 className="pjw-h">Site photos</h3>
                        <ul className="pjw-photos">
                          {photos.map((ph, k) => (
                            <li key={ph.src}>
                              <button type="button" onClick={() => setBox(k)} aria-label={`${ph.title}: open photo`}>
                                <Img src={ph.src} alt={ph.title} loading="lazy" />
                                <span className="pjw-zoom" aria-hidden="true">
                                  <Expand size={15} />
                                </span>
                              </button>
                              <p>{ph.title}</p>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}

                    {/* the card photo is a free-licence photo of this kind of plant: its credit */}
                    {cover?.credit && (
                      <p className="pjw-credit">
                        Representative photo ({cover.credit.subject.toLowerCase()}):{' '}
                        <a href={cover.credit.url} target="_blank" rel="noopener noreferrer">
                          {cover.credit.author}, {cover.credit.license}, Wikimedia Commons
                        </a>
                      </p>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* previous / next, and the way to get in touch */}
              {/* the foot: previous / position / next as one control (a thin line shows
                  how far through the heading's projects), the next project's name
                  (desktop), and the way to get in touch */}
              <footer className="pjw-foot">
                <div className="pjw-nav">
                  <button type="button" className="pjw-step" onClick={() => prev && onGo(prev.id)} disabled={!prev} aria-label={prev ? `Previous project: ${projectName(prev.client)}` : 'Previous project'}>
                    <ChevronLeft size={19} aria-hidden="true" />
                  </button>
                  <span className="pjw-pos" aria-live="polite" aria-label={`Project ${i + 1} of ${list.length}`}>
                    <span aria-hidden="true">
                      <b>{String(i + 1).padStart(2, '0')}</b> / {String(list.length).padStart(2, '0')}
                    </span>
                    <i aria-hidden="true" style={{ transform: `scaleX(${list.length ? (i + 1) / list.length : 0})` }} />
                  </span>
                  <button type="button" className="pjw-step" onClick={() => next && onGo(next.id)} disabled={!next} aria-label={next ? `Next project: ${projectName(next.client)}` : 'Next project'}>
                    <ChevronRight size={19} aria-hidden="true" />
                  </button>
                </div>
                {next && (
                  <button type="button" className="pjw-upnext" onClick={() => onGo(next.id)} tabIndex={-1} aria-hidden="true">
                    <em>Next project</em>
                    <span>{projectName(next.client)}</span>
                  </button>
                )}
                <Link to="/contact" className="pjw-cta">
                  <MessageSquareText size={17} aria-hidden="true" />
                  Discuss a similar project
                  <ArrowRight className="pjw-cta-go" size={16} aria-hidden="true" />
                </Link>
              </footer>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <Lightbox items={photos} index={box} onChange={setBox} />
    </>,
    document.body,
  )
}
