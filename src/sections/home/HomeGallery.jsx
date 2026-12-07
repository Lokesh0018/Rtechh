import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { EASE } from '../../components/ui/Reveal.jsx'
import { GALLERY } from '../../data/home.js'
import { getLenis } from '../../hooks/useLenis.js'
import './HomeGallery.css'
import Img from '../../components/ui/Img.jsx'

/* Workshop & plant sites (home): heading, then all eight photo tiles in one screen
   with the title on the photo. A tile opens the photo large with its caption. */

const N = GALLERY.items.length

export default function HomeGallery() {
  const reduce = useReducedMotion()
  const [open, setOpen] = useState(null) // index or null
  const lastTrigger = useRef(null)
  const closeBtn = useRef(null)

  const close = useCallback(() => setOpen(null), [])
  const step = useCallback((d) => setOpen((v) => (v === null ? v : (v + d + N) % N)), [])

  useEffect(() => {
    if (open === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close, step])

  // lock the page behind the lightbox and return focus when it closes
  const isOpen = open !== null
  useEffect(() => {
    const lenis = getLenis()
    if (isOpen) {
      lenis?.stop()
      document.documentElement.style.overflow = 'hidden'
      closeBtn.current?.focus()
    } else {
      lenis?.start()
      document.documentElement.style.overflow = ''
      lastTrigger.current?.focus({ preventScroll: true })
    }
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [isOpen])

  const item = isOpen ? GALLERY.items[open] : null
  // "OUR WORKSHOP & PLANT SITES" → "OUR WORKSHOP" + blue "& PLANT SITES"
  const [first, last] = GALLERY.heading.split(' & ')

  return (
    <section className="gsx" id="gallery" aria-labelledby="gallery-h">
      <div className="frame">
        <div className="gsx-head">
          <motion.h2
            id="gallery-h"
            className="gsx-title"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            {first} <span>&amp; {last}</span>
          </motion.h2>
        </div>

        <ul className="gsx-grid">
          {GALLERY.items.map((g, i) => (
            <motion.li
              key={g.title}
              initial={reduce ? false : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.7, ease: EASE, delay: (i % 4) * 0.07 }}
            >
              <button
                type="button"
                className="gsx-tile"
                onClick={(e) => {
                  lastTrigger.current = e.currentTarget
                  setOpen(i)
                }}
                aria-label={`${g.title} — open photo`}
              >
                {/* every tile the same size; the photo fills it, centred on its subject */}
                <Img src={g.src} alt={g.alt} loading="lazy" style={{ objectPosition: g.focus || '50% 50%' }} />
                <span className="gsx-name">{g.title}</span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>

      <AnimatePresence>
        {item && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={item.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={close}
          >
            <button ref={closeBtn} type="button" className="icon-btn lightbox-close" onClick={close} aria-label="Close">
              <X size={20} />
            </button>
            <button
              type="button"
              className="icon-btn lightbox-prev"
              onClick={(e) => {
                e.stopPropagation()
                step(-1)
              }}
              aria-label="Previous photo"
            >
              <ArrowLeft size={20} />
            </button>
            <button
              type="button"
              className="icon-btn lightbox-next"
              onClick={(e) => {
                e.stopPropagation()
                step(1)
              }}
              aria-label="Next photo"
            >
              <ArrowRight size={20} />
            </button>

            <motion.figure
              key={item.src + item.title}
              className="lightbox-figure"
              initial={{ opacity: 0, scale: 0.96, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              <Img src={item.src} alt={item.alt} />
              <figcaption>
                <span className="tile-tag">{GALLERY.lightboxNote}</span>
                <span className="lightbox-title">{item.title}</span>
                <span className="lightbox-text">{item.text}</span>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
