import '@fontsource/teko/latin-500.css' // Latin only (audit L1)
import '@fontsource/teko/latin-600.css'
import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EASE } from '../../components/ui/Reveal.jsx'
import { HERO, HERO_SLIDES } from '../../data/home.js'
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js'
import './HomeHero.css'
import Img, { srcSetOf } from '../../components/ui/Img.jsx'

/* Home hero: R TECHH's own text over a simple full-width slider of real project
   photographs (cross-fade + slow zoom). Big condensed title, three checked points,
   two rounded buttons, thin side arrows and two white cards on the bottom edge.
   Every word comes from R TECHH's data (HERO). */

// seconds per photograph — the same as the slow zoom (hero.css, hx-zoom 3s), so the
// next photo comes as soon as the zoom ends (asked for, 2026-11-26: it used to wait)
const STEP = 3

// "FOUNDED DECEMBER 2026" → "Founded December 2026"
const titleCase = (t) => t.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase())

const rise = (reduce, delay) => ({
  initial: reduce ? false : { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.85, ease: EASE, delay },
})

export default function HomeHero() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const touchX = useRef(null)
  const inView = useInView(ref)
  usePauseOffscreen(ref) // the title's light sweep (a CSS loop) rests while off screen
  const [i, setI] = useState(0)
  const n = HERO_SLIDES.length
  const go = useCallback((k) => setI(((k % n) + n) % n), [n])
  // (no longer paused while the mouse is over the header: the header fills the screen,
  // so a resting mouse stopped the photos after the zoom — asked for, 2026-11-26)
  const playing = inView && !reduce
  const s = HERO_SLIDES[i]

  // next photograph every few seconds (paused off screen or for reduced motion)
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => go(i + 1), STEP * 1000)
    return () => clearTimeout(t)
  }, [playing, i, go])

  // fetch only the next photograph while this one shows (at the size this screen
  // needs), so the first visit does not download every slide at once
  useEffect(() => {
    if (!playing) return
    const next = HERO_SLIDES[(i + 1) % n].image
    const load = () => {
      const im = new Image()
      im.sizes = '100vw'
      im.srcset = srcSetOf(next) || ''
      im.src = next
    }
    const id = window.requestIdleCallback ? requestIdleCallback(load, { timeout: 2000 }) : setTimeout(load, 1200)
    return () => (window.cancelIdleCallback ? cancelIdleCallback(id) : clearTimeout(id))
  }, [playing, i, n])

  return (
    <section
      ref={ref}
      className="hx"
      aria-labelledby="hero-title"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(i + 1)
        if (e.key === 'ArrowLeft') go(i - 1)
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current == null) return
        const dx = e.changedTouches[0].clientX - touchX.current
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1))
        touchX.current = null
      }}
    >
      {/* photographs: cross-fade, slow zoom while shown */}
      <div className="hx-slides" aria-hidden="true">
        <AnimatePresence initial={false}>
          <motion.div key={s.image} className="hx-slide" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : 0.7, ease: 'easeInOut' }}>
            <Img src={s.image} alt="" className="hx-img" fetchPriority={i === 0 ? 'high' : undefined} />
          </motion.div>
        </AnimatePresence>
        <div className="hx-shade" />
      </div>

      <div className="frame hx-layout">
        <div className="hx-copy">
          {/* "FOUNDED DECEMBER 2026" as a frosted chip with an orange dot */}
          <motion.p className="hx-tag" {...rise(reduce, 0.15)}>
            <span className="hx-tag-dot" aria-hidden="true" />
            {titleCase(HERO.eyebrow)}
          </motion.p>
          <motion.h1 id="hero-title" className="hx-title" {...rise(reduce, 0.25)}>
            {HERO.title}
          </motion.h1>
          {/* "DESIGN • ENGINEERING • CONSTRUCTION" with small orange diamonds */}
          <motion.p className="hx-tagline" {...rise(reduce, 0.37)}>
            {/* (read out once, as words; the spans below are the look) */}
            <span className="sr-only">{HERO.tagline}</span>
            {HERO.tagline.split('•').map((w, k) => (
              <span key={w} aria-hidden="true">
                {k > 0 && <i className="hx-diamond" />}
                {w.trim()}
              </span>
            ))}
          </motion.p>
          <motion.ul className="hx-points" {...rise(reduce, 0.5)}>
            {HERO.points.map((p) => (
              <li key={p}>
                <span className="hx-check" aria-hidden="true">
                  <Check size={12} strokeWidth={3.2} />
                </span>
                {p}
              </li>
            ))}
          </motion.ul>
          <motion.div className="hx-actions" {...rise(reduce, 0.62)}>
            {HERO.actions.map((a) => (
              <Link key={a.label} to={a.to} className={`hx-btn ${a.primary ? 'is-solid' : 'is-line'}`}>
                {a.label}
                {a.primary ? <ArrowRight size={18} aria-hidden="true" /> : <ArrowUpRight size={18} aria-hidden="true" />}
              </Link>
            ))}
          </motion.div>
        </div>
      </div>

      {/* slider bar: which photo (01 / 05), what it shows, progress, prev / next */}
      <div className="frame hx-bar">
        <div className="hx-now" aria-live="polite">
          <span className="hx-count">
            <b>{String(i + 1).padStart(2, '0')}</b> / {String(n).padStart(2, '0')}
          </span>
          <span className="hx-caption">{s.caption}</span>
        </div>
        <div className="hx-progress" aria-hidden="true">
          {HERO_SLIDES.map((x, k) => (
            <span key={x.image} className={`hx-seg ${k < i ? 'is-done' : ''}`}>
              {k === i && <i key={i} className={`hx-fill ${playing ? '' : 'is-paused'}`} style={{ animationDuration: `${STEP}s` }} />}
            </span>
          ))}
        </div>
        <div className="hx-nav">
          <button type="button" className="hx-arrow" onClick={() => go(i - 1)} aria-label="Previous photo">
            <ChevronLeft size={18} />
          </button>
          <button type="button" className="hx-arrow" onClick={() => go(i + 1)} aria-label="Next photo">
            <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </section>
  )
}
