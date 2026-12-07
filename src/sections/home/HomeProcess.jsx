import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EASE } from '../../components/ui/Reveal.jsx'
import { PROCESS } from '../../data/home.js'
import './HomeProcess.css'
import { rsp } from '../../components/ui/Img.jsx'

/* Our Process (home), redesigned 2026-12-02 (asked for: "change completely"): a
   capability explorer on a navy band. Left: the eight steps as a tab list (number,
   title, category); the active one carries an orange progress line and the next
   step takes over by itself every few seconds while the section is on screen. Right: one large card for the chosen step
   — photo with its big step number, category chip, title, description, and
   previous / next. Phones: the steps become a row of chips over the card; the
   photo can be swiped. Words and photos are the same PROCESS data as before. */

const STEPS = PROCESS.steps
const N = STEPS.length
const STEP_MS = 5000 // each step stays this long, then the next one comes in by itself

// "OUR PROCESS" → "Our Process"; "EXPLORE ALL CAPABILITIES" → "Explore All Capabilities"
const titleCase = (t) => t.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase())

const up = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.7, ease: EASE, delay },
})

export default function HomeProcess() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const rootRef = useRef(null)
  const tabRefs = useRef([])
  const chipsRef = useRef(null)
  const touch = useRef(null)
  const onScreen = useInView(rootRef, { margin: '0px 0px -20% 0px' })
  // the cards keep changing on their own while the section is on screen (asked for,
  // 2026-12-02: no pause on hover); a click shows that step and the cycle goes on from it
  const playing = onScreen && !reduce

  const go = useCallback((k) => setActive(((k % N) + N) % N), [])

  // next step by itself every few seconds while on screen
  useEffect(() => {
    if (!playing) return
    const t = setTimeout(() => go(active + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [playing, active, go])

  // phones: keep the active chip in view in the scrolling row
  useEffect(() => {
    const row = chipsRef.current
    const chip = row?.children[active]
    if (!row || !chip || row.scrollWidth <= row.clientWidth) return
    row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [active, reduce])

  // tab list keys: arrows move and focus, Home / End jump
  const onKey = (e) => {
    const map = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
    let next = null
    if (e.key in map) next = (active + map[e.key] + N) % N
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = N - 1
    if (next == null) return
    e.preventDefault()
    go(next)
    tabRefs.current[next]?.focus()
  }

  const swipe = {
    onTouchStart: (e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }),
    onTouchEnd: (e) => {
      const s = touch.current
      touch.current = null
      if (!s) return
      const dx = e.changedTouches[0].clientX - s.x
      const dy = e.changedTouches[0].clientY - s.y
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return
      go(active + (dx < 0 ? 1 : -1))
    },
  }

  const s = STEPS[active]
  // "DESIGN, ENGINEERING & EPC CAPABILITIES" → white first line, blue second
  const [first, last] = PROCESS.heading.split(' & ')

  return (
    <section
      ref={rootRef}
      className="pcx"
      id="process"
      aria-labelledby="process-h"
    >
      <div className="pcx-grid-bg" aria-hidden="true" />
      <div className="frame">
        <div className="pcx-body">
          <div className="pcx-left">
          <div className="pcx-head">
            <motion.p className="pcx-label" {...up(reduce)}>
              <span className="pcx-label-dot" aria-hidden="true" />
              {titleCase(PROCESS.label)}
            </motion.p>
            <motion.h2 id="process-h" className="pcx-title" {...up(reduce, 0.05)}>
              {first} <span>&amp; {last}</span>
            </motion.h2>
            <motion.div {...up(reduce, 0.1)}>
              <Link to={PROCESS.link.to} className="pcx-link">
                {titleCase(PROCESS.link.label)}
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </motion.div>
          </div>

          {/* the eight steps */}
          <motion.div
            ref={chipsRef}
            className="pcx-tabs"
            role="tablist"
            aria-label="Our process steps"
            aria-orientation="vertical"
            onKeyDown={onKey}
            {...up(reduce, 0.1)}
          >
            {STEPS.map((x, i) => {
              const on = i === active
              return (
                <button
                  key={x.step}
                  ref={(el) => (tabRefs.current[i] = el)}
                  type="button"
                  role="tab"
                  id={`pcx-tab-${i}`}
                  aria-selected={on}
                  aria-controls="pcx-panel"
                  tabIndex={on ? 0 : -1}
                  className={`pcx-tab ${on ? 'is-on' : ''}`}
                  onClick={() => go(i)}
                >
                  <span className="pcx-tab-num">{x.step}</span>
                  <span className="pcx-tab-words">
                    <span className="pcx-tab-title">{x.title}</span>
                    <span className="pcx-tab-cat">{titleCase(x.category)}</span>
                  </span>
                  {on && (
                    <span className="pcx-tab-track" aria-hidden="true">
                      <i
                        key={active}
                        className={`pcx-tab-fill ${playing ? '' : 'is-paused'}`}
                        style={{ animationDuration: `${STEP_MS}ms` }}
                      />
                    </span>
                  )}
                </button>
              )
            })}
          </motion.div>
          </div>

          {/* the chosen step */}
          <motion.div
            id="pcx-panel"
            className="pcx-card"
            role="tabpanel"
            aria-labelledby={`pcx-tab-${active}`}
            aria-live="polite"
            {...up(reduce, 0.15)}
          >
            <div className="pcx-media" {...swipe}>
              <AnimatePresence initial={false}>
                <motion.img
                  key={s.image}
                  {...rsp(s.image, '(max-width: 899px) 100vw, 50vw')}
                  alt={s.title}
                  loading="lazy"
                  className={s.whole ? 'is-whole' : ''}
                  style={{ objectPosition: s.focus || '50% 50%' }}
                  initial={reduce ? false : { opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
                />
              </AnimatePresence>
              <div className="pcx-media-shade" aria-hidden="true" />
              <span className="pcx-chip">{titleCase(s.category)}</span>
            </div>

            <div className="pcx-copy">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={s.step}
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: EASE }}
                >
                  <h3 className="pcx-name">{s.title}</h3>
                  <p className="pcx-text">{s.description}</p>
                </motion.div>
              </AnimatePresence>

              <div className="pcx-foot">
                <div className="pcx-progress">
                  <span className="pcx-count">
                    Step <b>{active + 1}</b> of {N}
                  </span>
                  <span className="pcx-dots" aria-hidden="true">
                    {STEPS.map((x, i) => (
                      <i key={x.step} className={i === active ? 'is-on' : i < active ? 'is-done' : ''} />
                    ))}
                  </span>
                </div>
                <div className="pcx-nav">
                  <button type="button" className="pcx-arrow" onClick={() => go(active - 1)} aria-label="Previous step">
                    <ChevronLeft size={18} />
                  </button>
                  <button type="button" className="pcx-arrow" onClick={() => go(active + 1)} aria-label="Next step">
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
