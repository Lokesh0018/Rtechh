import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { EASE } from '../components/Reveal.jsx'
import { PROCESS } from '../data/home.js'
import './process.css'

/* Our Process (home): the eight steps scroll on the left while one large photo
   stays in place on the right and changes to the step being read. The section's
   background is one light steel-blue throughout (asked for: it used to change to a
   tint matched to each photo). Phones: on a white ground, one photo with its
   step's words under it; the photos slide sideways by themselves every few
   seconds and can be swiped (asked for). */

const STEPS = PROCESS.steps

const up = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.7, ease: EASE, delay },
})

const N = STEPS.length
const SLIDE_MS = 2800 // phones: how long each photo stays before the next slides in (was 4000: asked for faster)

export default function Process() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [phone, setPhone] = useState(false)
  const stepRefs = useRef([])
  const mediaRef = useRef(null)
  const onScreen = useInView(mediaRef, { margin: '0px 0px -15% 0px' })
  const touch = useRef(null)

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 999px)')
    const sync = () => setPhone(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    // laptop: the step crossing the middle band of the screen is the active one
    const io = new IntersectionObserver(
      (entries) => {
        if (mq.matches) return
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number(e.target.dataset.i))
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    stepRefs.current.forEach((el) => el && io.observe(el))
    return () => {
      io.disconnect()
      mq.removeEventListener('change', sync)
    }
  }, [])

  // phones (asked for, 2026-11-25: "automatic ga move, photos side ki"): the photos
  // slide sideways by themselves, one every few seconds, while the section is on
  // screen; a swipe moves them by hand (the timer starts again from the new photo).
  // (Before: the photo stayed pinned while the page scrolled, which left white under
  // short texts and cut long ones.)
  useEffect(() => {
    if (!phone || reduce || !onScreen) return
    const t = setTimeout(() => setActive((a) => (a + 1) % N), SLIDE_MS)
    return () => clearTimeout(t)
  }, [phone, reduce, onScreen, active])

  const swipe = {
    onTouchStart: (e) => {
      touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    },
    onTouchEnd: (e) => {
      const s = touch.current
      touch.current = null
      if (!s || !phone) return
      const dx = e.changedTouches[0].clientX - s.x
      const dy = e.changedTouches[0].clientY - s.y
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return
      setActive((a) => (a + (dx < 0 ? 1 : N - 1)) % N)
    },
  }
  // where a photo sits relative to the one on show: 0 = on show, 1 = next (waiting on
  // the right), -1 = previous (gone to the left); going round, the next always comes
  // from the right
  const offset = (i) => {
    const d = (((i - active) % N) + N) % N
    return d > N / 2 ? d - N : d
  }

  // "DESIGN, ENGINEERING & EPC CAPABILITIES" → two lines, the second in blue
  const [first, last] = PROCESS.heading.split(' & ')

  return (
    <section className="psx" id="process" aria-labelledby="process-h">
      <div className="frame">
        <div className="psx-head">
          <div>
            <motion.p className="psx-label" {...up(reduce)}>
              {PROCESS.label}
            </motion.p>
            <motion.h2 id="process-h" className="psx-title" {...up(reduce, 0.05)}>
              {first}
              <span>&amp; {last}</span>
            </motion.h2>
          </div>
        </div>

        <div className="psx-grid">
          {/* steps that scroll */}
          <ol className="psx-steps">
            {STEPS.map((s, i) => (
              <li
                key={s.step}
                ref={(el) => (stepRefs.current[i] = el)}
                data-i={i}
                className={`psx-step ${i === active ? 'is-on' : ''}`}
                aria-current={i === active ? 'step' : undefined}
              >
                <p className="psx-cat">{s.category}</p>
                <h3 className="psx-name">{s.title}</h3>
                <p className="psx-text">{s.description}</p>
              </li>
            ))}
          </ol>

          {/* the photo that stays while the steps scroll */}
          <div className="psx-media" aria-hidden="true" ref={mediaRef}>
            <div className="psx-frame" {...swipe}>
              {/* every photo fills the same frame, centred on its subject; on phones
                  they stand side by side and slide (--o: places from the one on show) */}
              {STEPS.map((s, i) => {
                const o = offset(i)
                return (
                  // `whole` (an upright photo): the whole photo shows, not cropped to the
                  // wide frame, on the step's own plain tint (asked for: "zoom out")
                  <span key={s.image} className={`psx-shot ${i === active ? 'is-on' : ''}${Math.abs(o) <= 1 ? ' is-near' : ''}`} style={{ '--o': o, background: s.whole ? s.tint : undefined }}>
                    <img src={s.image} alt="" loading={phone && Math.abs(o) <= 1 ? 'eager' : 'lazy'} style={{ objectPosition: s.focus || '50% 50%', objectFit: s.whole ? 'contain' : undefined }} />
                  </span>
                )
              })}
            </div>
            <div className="psx-bar">
              {STEPS.map((s, i) => (
                <span key={s.step} className={i <= active ? 'is-done' : ''} />
              ))}
            </div>
            {/* phones only: the step's words right under its photo. All eight are
                stacked in the same place and only the current one shows, so the block
                is always as tall as the longest — nothing below jumps, no text is cut */}
            <div className="psx-nows">
              {STEPS.map((s, i) => (
                <div key={s.step} className={`psx-now ${i === active ? 'is-on' : ''}`}>
                  <p className="psx-cat">{s.category}</p>
                  <p className="psx-name">{s.title}</p>
                  <p className="psx-text">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
