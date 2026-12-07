import { AnimatePresence, m as motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, MessageSquareText, Minus, Plus, RotateCcw, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { getLenis } from '../../hooks/useLenis.js'
import { EASE } from './Reveal.jsx'
import './Lightbox.css'
import Img, { fullSrc } from './Img.jsx'

/* Full-screen photo viewer with previous/next, keyboard (Esc, ←, →) and focus return.
   items: [{ src, title, tag?, text?, alt? }] · index: number | null
   Drawn straight into the page body (2026-12-04): inside a section it could end up
   under the next section's content (each section is its own layer).
   variant="model" (the 3D models), 2026-12-04: a model viewer — the model large on
   a dark blueprint stage (corner marks, spotlight, floor shadow) that can be zoomed
   (+ / − / reset, the mouse wheel, a double-click) and dragged about when zoomed;
   beside it a panel with the tag, "03 / 08", the name and line, a list of all the
   models to jump between, previous / next and "Discuss your project".
   Phones: the stage on top, the panel under it, the models as a sideways strip.
   variant="gallery": the same viewer for the Gallery page's photos (the photo fills
   the stage; the list is "All photos"). */
export default function Lightbox({ items, index, onChange, label = 'Photo', variant }) {
  const open = index !== null && index !== undefined && items[index]
  const closeBtn = useRef(null)
  const opener = useRef(null)
  const n = items.length
  const close = useCallback(() => onChange(null), [onChange])
  const step = useCallback((d) => onChange((index + d + n) % n), [index, n, onChange])

  useEffect(() => {
    if (!open) return
    opener.current = document.activeElement
    const lenis = getLenis()
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = ''
      opener.current?.focus?.({ preventScroll: true })
    }
  }, [Boolean(open)]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close, step])

  const item = open ? items[index] : null
  // the model viewer layout, for the 3D models and (with photos filling the stage)
  // for the Gallery page's photos
  const model = variant === 'model' || variant === 'gallery'
  const photos = variant === 'gallery'
  const pad = (v) => String(v).padStart(2, '0')

  // the model view: zoom and drag (back to 100% for every new model)
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const drag = useRef(null)
  useEffect(() => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }, [index])
  const zoomTo = (z) => {
    const next = Math.min(3, Math.max(1, Math.round(z * 100) / 100))
    setZoom(next)
    if (next === 1) setPan({ x: 0, y: 0 })
  }
  const onWheel = (e) => zoomTo(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15))
  const onDown = (e) => {
    // presses on the zoom buttons are clicks, not drags (capturing the pointer here
    // used to swallow the first click on "reset")
    if (zoom === 1 || e.target.closest('button')) return
    drag.current = { x: e.clientX - pan.x, y: e.clientY - pan.y }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => {
    if (!drag.current) return
    setPan({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })
  }
  const onUp = () => {
    drag.current = null
  }

  if (model) {
    return createPortal(
      <AnimatePresence>
        {item && (
          <motion.div
            className={`lbx is-model${photos ? ' is-gallery' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={item.title || label}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          >
            <motion.div
              className="lbm"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.45, ease: EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* the stage */}
              <div
                className={`lbm-stage${zoom > 1 ? ' is-zoomed' : ''}`}
                onWheel={onWheel}
                onDoubleClick={() => zoomTo(zoom > 1 ? 1 : 2)}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
              >
                <span className="lbm-marks" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                {/* zoom and drag on a plain wrapper; the model's own fade on the image */}
                <span className="lbm-pan" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={item.src}
                      src={fullSrc(item.src)} /* opened: the full-size photo */
                      alt={item.alt || item.title || ''}
                      draggable="false"
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    />
                  </AnimatePresence>
                </span>
                {/* zoom controls */}
                <div className="lbm-zoom" onDoubleClick={(e) => e.stopPropagation()} onPointerDown={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => zoomTo(zoom / 1.25)} disabled={zoom <= 1} aria-label="Zoom out">
                    <Minus size={16} />
                  </button>
                  <span aria-live="polite">{Math.round(zoom * 100)}%</span>
                  <button type="button" onClick={() => zoomTo(zoom * 1.25)} disabled={zoom >= 3} aria-label="Zoom in">
                    <Plus size={16} />
                  </button>
                  <button type="button" onClick={() => zoomTo(1)} disabled={zoom === 1} aria-label="Reset view">
                    <RotateCcw size={15} />
                  </button>
                </div>
                <p className="lbm-hint" aria-hidden="true">
                  {zoom > 1 ? 'Drag to move around' : 'Scroll or double-click to zoom'}
                </p>
              </div>

              {/* the panel */}
              <aside className="lbm-panel">
                <div className="lbm-top">
                  {item.tag && <span className="lbm-chip">{item.tag}</span>}
                  {n > 1 && (
                    <span className="lbm-pos" aria-live="polite">
                      <b>{pad(index + 1)}</b> / {pad(n)}
                    </span>
                  )}
                  <button ref={closeBtn} type="button" className="lbm-close" onClick={close} aria-label="Close">
                    <X size={19} />
                  </button>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={item.src} className="lbm-info" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    {item.title && <h2 className="lbm-title">{item.title}</h2>}
                    {item.text && <p className="lbm-text">{item.text}</p>}
                  </motion.div>
                </AnimatePresence>

                {n > 1 && (
                  <>
                    <p className="lbm-list-h">{photos ? `All photos (${n})` : 'All models'}</p>
                    <ul className="lbm-list" aria-label={photos ? 'All photos' : 'All models'}>
                      {items.map((it, k) => (
                        <li key={it.src}>
                          <button type="button" className={k === index ? 'is-on' : ''} onClick={() => onChange(k)} aria-current={k === index || undefined}>
                            <span className="lbm-thumb">
                              <Img src={it.thumb || it.src} alt="" loading="lazy" decoding="async" sizes="96px" />
                            </span>
                            <span className="lbm-name">
                              <em>{pad(k + 1)}</em>
                              {it.title}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </>
                )}

                <div className="lbm-foot">
                  {n > 1 && (
                    <div className="lbm-nav">
                      <button type="button" onClick={() => step(-1)} aria-label={photos ? 'Previous photo' : 'Previous model'}>
                        <ArrowLeft size={18} />
                      </button>
                      <button type="button" onClick={() => step(1)} aria-label={photos ? 'Next photo' : 'Next model'}>
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  )}
                  <Link to="/contact" className="lbm-cta" onClick={close}>
                    <MessageSquareText size={16} aria-hidden="true" />
                    Discuss your project
                  </Link>
                </div>
              </aside>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
      document.body,
    )
  }

  return createPortal(
    <AnimatePresence>
      {item && (
        <motion.div className="lbx" role="dialog" aria-modal="true" aria-label={item.title || label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
          <button ref={closeBtn} type="button" className="lbx-btn lbx-close" onClick={close} aria-label="Close">
            <X size={20} />
          </button>
          {n > 1 && (
            <>
              <button type="button" className="lbx-btn lbx-prev" onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label="Previous photo">
                <ArrowLeft size={20} />
              </button>
              <button type="button" className="lbx-btn lbx-next" onClick={(e) => { e.stopPropagation(); step(1) }} aria-label="Next photo">
                <ArrowRight size={20} />
              </button>
            </>
          )}
          <motion.figure key={item.src + index} className="lbx-fig" initial={{ opacity: 0, scale: 0.97, y: 14 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.4, ease: EASE }} onClick={(e) => e.stopPropagation()}>
            <img src={fullSrc(item.src)} alt={item.alt || item.title || ''} /* opened: the full-size photo */ />
            <figcaption>
              <span className="lbx-meta">
                {item.tag && <span className="lbx-tag">{item.tag}</span>}
              </span>
              {item.title && <span className="lbx-title">{item.title}</span>}
              {item.text && <span className="lbx-text">{item.text}</span>}
            </figcaption>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
