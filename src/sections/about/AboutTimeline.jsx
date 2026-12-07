import { m as motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Building2, ChartColumnIncreasing, FileText, Globe, Handshake, Layers, Settings } from 'lucide-react'
import { useRef, useState } from 'react'
import { EASE } from '../../components/ui/Reveal.jsx'
import './AboutTimeline.css'

/* About — "Our Journey" (2026-12-03, redesigned): a vertical timeline on navy.
   A glowing spine runs down the middle; as the page scrolls, an orange → blue line
   fills it and each year's node lights up when the line reaches it. Milestone
   cards alternate left and right and slide in from their side: icon tile, the
   year, the title and its details (the last milestone, in orange, lists its
   points). Phones: the spine on the left, all cards on the right.
   Words from ABOUT_PAGE.legacy. (Earlier: a rising orange line over a dusk photo.) */

const ICONS = {
  founded: Building2,
  equipment: Settings,
  epc: FileText,
  export: Globe,
  design: Layers,
  order: Handshake,
  growth: ChartColumnIncreasing,
}

export default function AboutTimeline({ legacy }) {
  const reduce = useReducedMotion()
  const listRef = useRef(null)
  const items = legacy.items
  const [reached, setReached] = useState(reduce ? items.length : 0)

  // how far the line has filled: from the first node reaching the middle of the
  // screen to the last one doing so
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 55%', 'end 55%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 })
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (reduce) return
    // node i sits at roughly i / (n - 1) of the way down
    const n = items.length
    setReached(Math.min(n, Math.floor(v * (n - 1) + 1.02)))
  })

  // "Milestones of Engineering Excellence" → last word in orange
  const words = legacy.title.split(' ')
  const last = words.pop()

  const rise = (delay = 0) =>
    reduce
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 20 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '0px 0px -10% 0px' },
          transition: { duration: 0.6, ease: EASE, delay },
        }

  return (
    <section className="ajx" aria-labelledby="ajx-h">
      <div className="ajx-grid-bg" aria-hidden="true" />
      <div className="frame">
        <motion.div className="ajx-head" {...rise()}>
          <p className="ajx-label">
            <span className="ajx-label-dot" aria-hidden="true" />
            {legacy.label.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase())}
          </p>
          <h2 className="ajx-title" id="ajx-h">
            {words.join(' ')} <span>{last}</span>
          </h2>
          <p className="ajx-sub">{legacy.text}</p>
        </motion.div>

        <ol className="ajx-list" ref={listRef}>
          {/* the spine and the line that fills it as the page scrolls */}
          <span className="ajx-spine" aria-hidden="true">
            <motion.i className="ajx-fill" style={{ scaleY: reduce ? 1 : fill }} />
          </span>

          {items.map((m, i) => {
            const Icon = ICONS[m.icon] || Building2
            const right = i % 2 === 1
            const lit = i < reached
            const isLast = i === items.length - 1
            return (
              <li key={m.year + m.title} className={`ajx-item${right ? ' is-right' : ''}${lit ? ' is-lit' : ''}${isLast ? ' is-last' : ''}`}>
                <span className="ajx-node" aria-hidden="true">
                  <i />
                </span>
                <motion.article
                  className="ajx-card"
                  initial={reduce ? false : { opacity: 0, x: right ? 40 : -40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: '0px 0px -12% 0px' }}
                  transition={{ duration: 0.65, ease: EASE }}
                >
                  <div className="ajx-card-top">
                    <span className="ajx-ico" aria-hidden="true">
                      <Icon size={20} />
                    </span>
                    <span className="ajx-year">{m.year}</span>
                  </div>
                  <h3 className="ajx-name">{m.title}</h3>
                  {m.text && <p className="ajx-text">{m.text}</p>}
                  {m.points?.length > 0 && (
                    <ul className="ajx-points">
                      {m.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  )}
                </motion.article>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
