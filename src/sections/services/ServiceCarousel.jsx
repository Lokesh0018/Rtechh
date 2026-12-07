import { m as motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EASE } from '../../components/ui/Reveal.jsx'
import './ServiceCarousel.css'
import Img from '../../components/ui/Img.jsx'

/* Services page: the nine services as a centre-focus carousel (from the user's
   "theme carousel" reference): the chosen card large in the middle, its neighbours
   smaller on each side (the next ones cut by the screen edges) and a "01 / 09" count
   at the top (no arrows — removed on request). It moves on to the next service by
   itself every few seconds while on screen — everything glides one place and the
   next card grows into the middle. A swipe or a click on a side card brings that
   card to the middle (it carries on by itself after a pause); clicking the middle
   card opens the service. Still for reduced motion. */

const STEP = 1500 // ms each service stays in the middle (was 3000; asked to move fast)
const AFTER_CLICK = 4000 // ms it waits after an arrow, swipe or click before moving on
const SIDE = 0.78 // size of the side cards next to the middle one
const pad = (k) => String(k).padStart(2, '0')
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

export default function ServiceCarousel({ services, photoOf, tagOf, label }) {
  const reduce = useReducedMotion()
  const n = services.length
  const stageRef = useRef(null)
  const [w, setW] = useState(0)
  const [active, setActive] = useState(0)
  const holdUntil = useRef(0)
  const swipe = useRef(null)
  const swiped = useRef(false)
  const onScreen = useInView(stageRef, { amount: 0.4 })

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const read = () => setW(el.clientWidth)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // sizes from the stage's width
  const phone = w > 0 && w < 640
  const cw = phone ? Math.min(300, w * 0.72) : clamp(w * 0.24, 280, 360)
  const ch = Math.round(cw * 1.32)
  const gap = phone ? 14 : 26
  // where a card sits, by how many places it is from the middle
  const xOf = (d) => {
    const a = Math.abs(d)
    if (!a) return 0
    return Math.sign(d) * (cw / 2 + gap + (cw * SIDE) / 2 + (a - 1) * (cw * SIDE + gap))
  }
  const shown = phone ? 1 : 2 // places shown on each side

  // the next service, by itself (only while on screen)
  useEffect(() => {
    if (reduce || !onScreen || !n) return
    const wait = Math.max(STEP, holdUntil.current - Date.now())
    const t = setTimeout(() => setActive((a) => (a + 1) % n), wait)
    return () => clearTimeout(t)
  }, [active, onScreen, reduce, n])

  const go = (i) => {
    holdUntil.current = Date.now() + AFTER_CLICK
    setActive(((i % n) + n) % n)
  }

  // a swipe or drag sideways moves one place
  const onPointerDown = (e) => {
    swipe.current = { x: e.clientX, y: e.clientY }
    swiped.current = false
  }
  const onPointerUp = (e) => {
    const s = swipe.current
    swipe.current = null
    if (!s) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
      swiped.current = true
      go(active + (dx < 0 ? 1 : -1))
    }
  }

  return (
    <div className="svx" aria-roledescription="carousel" aria-label="Our services">
      <div className="frame svx-head">
        <p className="sv-row-hint">{label}</p>
        <p className="svx-count" aria-live="polite">
          <strong>{pad(active + 1)}</strong>
          <span>/{pad(n)}</span>
        </p>
      </div>

      <div
        ref={stageRef}
        className="svx-stage"
        style={{ height: ch + 48 }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipe.current = null)}
      >
        {w > 0 &&
          services.map((s, i) => {
            // how many places this card is from the middle (going round the shorter way)
            let d = i - active
            if (d > n / 2) d -= n
            if (d < -n / 2) d += n
            const a = Math.abs(d)
            const here = d === 0
            return (
              <motion.div
                key={s.slug}
                className={`svx-card${here ? ' is-on' : ''}`}
                style={{ width: cw, height: ch, marginLeft: -cw / 2, marginTop: -ch / 2, zIndex: 10 - a }}
                initial={false}
                animate={{ x: xOf(d), scale: here ? 1 : SIDE, opacity: a <= shown ? 1 : 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.45, ease: EASE }}
                aria-hidden={here ? undefined : 'true'}
              >
                <Link
                  to={`/services/${s.slug}`}
                  className="sv-tile"
                  tabIndex={here ? 0 : -1}
                  draggable={false}
                  aria-label={`${s.cardTitle}: explore service`}
                  onClick={(e) => {
                    // a side card comes to the middle; a swipe never opens a card
                    if (!here || swiped.current) {
                      e.preventDefault()
                      if (!here && !swiped.current) go(i)
                    }
                  }}
                >
                  <Img src={photoOf(s)} alt="" loading="lazy" draggable={false} />
                  <span className="sv-tile-shade" aria-hidden="true" />
                  <span className="sv-tile-tag">{tagOf(s)}</span>
                  <span className="sv-tile-body">
                    <span className="sv-tile-title">{s.cardTitle}</span>
                    <span className="sv-tile-text">{s.summary}</span>
                    <span className="sv-tile-btn">
                      Explore Service
                      <span className="sv-tile-go" aria-hidden="true">
                        <ArrowUpRight size={15} strokeWidth={2.2} />
                      </span>
                    </span>
                  </span>
                </Link>
              </motion.div>
            )
          })}
        {/* (the round arrows on the sides were removed on request) */}
      </div>
    </div>
  )
}
