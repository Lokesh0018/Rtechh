import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Counter from './Counter.jsx'
import { EASE } from './Reveal.jsx'
import SplitHeading from './SplitHeading.jsx'
import './engineeringHero.css'

/* Engineering page header: real site photographs of SAF engineering work in a framed
   reel (each one wipes in and slowly drifts) and the page's own figures in a title
   block underneath. */

const STEP = 5 // seconds per photograph

function PhotoReel({ shots, reduce }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' })
  const [i, setI] = useState(0)
  const [hover, setHover] = useState(false)
  const n = shots.length
  const playing = inView && !hover && !reduce && n > 1
  const s = shots[i]

  return (
    <div className="egh-reel" ref={ref} onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
      <div className="egh-reel-stage">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={s.src}
            className="egh-reel-frame"
            initial={reduce ? false : { clipPath: 'inset(0% 0% 0% 100%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ opacity: 0.6 }}
            transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
          >
            <img src={s.src} alt={s.title} className="egh-reel-img" fetchPriority={i === 0 ? 'high' : undefined} />
          </motion.div>
        </AnimatePresence>
        <span className="egh-reel-shade" aria-hidden="true" />
        <div className="egh-reel-cap" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={i} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.4, ease: EASE }}>
              <span className="egh-reel-tag">
                <span className="egh-live" aria-hidden="true" />
                {s.tag}
              </span>
              <span className="egh-reel-title">{s.title}</span>
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* one segment per photograph; the current one fills while it is shown */}
      <ol className="egh-reel-steps">
        {shots.map((x, k) => (
          <li key={x.src}>
            <button type="button" className={`${k === i ? 'is-on' : ''} ${k < i ? 'is-done' : ''}`} onClick={() => setI(k)} aria-label={`Show photo ${k + 1}: ${x.title}`} aria-current={k === i ? 'true' : undefined}>
              {k === i && !reduce && (
                <span
                  key={`fill-${i}`}
                  className="egh-reel-fill"
                  style={{ animationDuration: `${STEP}s`, animationPlayState: playing ? 'running' : 'paused' }}
                  onAnimationEnd={() => setI((v) => (v + 1) % n)}
                />
              )}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default function EngineeringHero({ eyebrow, title, intro, stats, shots }) {
  const reduce = useReducedMotion()

  // stats as they are written in the source: "30+", "2.6 - 51 MVA", "100%", "15,000+"
  const statValue = (v) => {
    const range = /^([\d.]+)\s*-\s*([\d.]+)\s*(\D*)$/.exec(v)
    if (range) {
      const dec = (range[1].split('.')[1] || '').length
      return (
        <>
          <Counter to={Number(range[1])} decimals={dec} duration={1.2} />
          <span className="egh-dash">–</span>
          <Counter to={Number(range[2])} duration={1.6} />
          {range[3] && <span className="egh-unit">{range[3].trim()}</span>}
        </>
      )
    }
    const m = /^([\d,]+)(\D*)$/.exec(v)
    if (m) {
      const num = Number(m[1].replace(/,/g, ''))
      return (
        <>
          <Counter to={num} duration={1.8} grouping={/,/.test(m[1])} />
          {m[2] && <span className="egh-unit">{m[2]}</span>}
        </>
      )
    }
    return v
  }

  return (
    <header className="egh">
      <div className="egh-bg" aria-hidden="true" />

      <div className="frame egh-layout">
        <div className="egh-copy">
          <nav className="egh-crumbs" aria-label="Breadcrumb">
            <Link to="/">HOME</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">ENGINEERING</span>
          </nav>
          <motion.p className="egh-eyebrow" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}>
            <span className="egh-tick" aria-hidden="true" />
            {eyebrow}
          </motion.p>
          <SplitHeading as="h1" text={title} className="egh-title" inView={false} delay={0.15} accentLast={1} />
          <motion.p className="egh-intro" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.45 }}>
            {intro}
          </motion.p>
        </div>

        <motion.figure className="egh-sheet" initial={reduce ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}>
          <span className="egh-sheet-corner is-tl" aria-hidden="true" />
          <span className="egh-sheet-corner is-br" aria-hidden="true" />
          <PhotoReel shots={shots} reduce={reduce} />
          {/* title block: the page's own figures */}
          <figcaption className="egh-block">
            <dl className="egh-stats">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd aria-label={s.value}>
                    <span aria-hidden="true">{statValue(s.value)}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </figcaption>
        </motion.figure>
      </div>
    </header>
  )
}
