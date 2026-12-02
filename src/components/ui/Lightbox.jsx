import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useCallback, useEffect, useRef } from 'react'
import { getLenis } from '../../hooks/useLenis.js'
import { EASE } from './Reveal.jsx'

/* Full-screen photo viewer with previous/next, keyboard (Esc, ←, →) and focus return.
   items: [{ src, title, tag?, text?, alt? }] · index: number | null */
export default function Lightbox({ items, index, onChange, label = 'Photo' }) {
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
  return (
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
            <img src={item.src} alt={item.alt || item.title || ''} />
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
    </AnimatePresence>
  )
}
