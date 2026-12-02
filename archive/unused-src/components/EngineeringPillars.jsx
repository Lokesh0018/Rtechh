import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { EASE, Label, Reveal } from './Reveal.jsx'
import SplitHeading from './SplitHeading.jsx'
import './engineeringPillars.css'

/* Engineering pillars: each pillar's real site photograph on a large stage beside
   its details, and an index of all six that doubles as the selector. The pillars
   play through on their own until the visitor picks one. */

const STEP = 5.5 // seconds per pillar

export default function EngineeringPillars({ pillars }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '0px 0px -25% 0px' })
  const [active, setActive] = useState(0)
  const [hover, setHover] = useState(false)
  const [pinned, setPinned] = useState(false)
  const items = pillars.items
  const n = items.length
  const p = items[active]
  const playing = inView && !hover && !pinned && !reduce
  const pick = (i) => {
    setActive((i + n) % n)
    setPinned(true)
  }

  return (
    <section className="epx" ref={ref} aria-labelledby="epx-h">
      <div className="frame">
        <div className="epx-head">
          <Label>{pillars.label}</Label>
          <div id="epx-h">
            <SplitHeading text={pillars.title} className="epx-title" accentLast={2} />
          </div>
          <Reveal as="p" className="epx-text">
            {pillars.text}
          </Reveal>
        </div>

        <div className="epx-stage" onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
          {/* photo stage */}
          <div className="epx-shot">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={p.image}
                className="epx-shot-frame"
                initial={reduce ? false : { clipPath: 'inset(0% 0% 0% 100%)' }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ opacity: 0.6 }}
                transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
              >
                <img src={p.image} alt={p.alt} loading="lazy" />
              </motion.div>
            </AnimatePresence>
            <span className="epx-shot-shade" aria-hidden="true" />
            <div className="epx-shot-nav">
              <button type="button" onClick={() => pick(active - 1)} aria-label="Previous pillar">
                <ChevronLeft size={18} />
              </button>
              <button type="button" onClick={() => pick(active + 1)} aria-label="Next pillar">
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* details */}
          <div className="epx-dossier" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={p.n}
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4, ease: EASE }}
              >
                <p className="epx-area">{p.area}</p>
                <h3 className="epx-name">{p.title}</h3>
                <p className="epx-copy">{p.text}</p>
                <p className="epx-tags-label">FOCUS AREAS</p>
                <ul className="epx-tags">
                  {p.tags.split('•').map((t) => (
                    <li key={t}>{t.trim()}</li>
                  ))}
                </ul>
              </motion.article>
            </AnimatePresence>
            <button type="button" className="epx-next" onClick={() => pick(active + 1)}>
              <span className="epx-next-label">NEXT PILLAR</span>
              <span className="epx-next-title">
                {items[(active + 1) % n].title}
              </span>
              <ArrowRight className="epx-next-go" size={17} aria-hidden="true" />
            </button>
          </div>
        </div>

        <ol className="epx-index">
          {items.map((it, i) => (
            <li key={it.n}>
              <button type="button" className={`epx-card ${i === active ? 'is-on' : ''}`} onClick={() => pick(i)} aria-pressed={i === active}>
                <span className="epx-card-thumb" aria-hidden="true">
                  <img src={it.image} alt="" loading="lazy" />
                </span>
                <span className="epx-card-area">{it.area}</span>
                <span className="epx-card-title">{it.title}</span>
                {i === active && !reduce && !pinned && (
                  <span
                    key={`bar-${active}`}
                    className="epx-card-bar"
                    style={{ animationDuration: `${STEP}s`, animationPlayState: playing ? 'running' : 'paused' }}
                    onAnimationEnd={() => setActive((a) => (a + 1) % n)}
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
