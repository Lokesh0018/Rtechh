import { m as motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'
import { LIFECYCLE } from '../../data/home.js'
import './HomeLifecycle.css'
import Img from '../../components/ui/Img.jsx'

/* Execution lifecycle (home), redesigned 2026-12-02: the five stages as one
   connected timeline. A track runs across the section with a numbered node per
   stage; when the section comes into view an orange line draws along it and the
   nodes light up in turn. Under each node a card: photo with a "Stage 0x" chip,
   the stage name and its one line. Phones: a vertical timeline (line and nodes
   on the left, cards on the right). Same words (LIFECYCLE) and photos as before.
   (Earlier version: alternating wide bands with slanted photos.) */

const STAGES = LIFECYCLE.stages

// one R TECHH photo per stage, in stage order; `focus` keeps the subject in frame
const PHOTOS = [
  { src: '/images/office/office-drawing-markup-hd.jpg', alt: 'Engineer marking up a client’s drawings', focus: '62% 48%' },
  { src: '/images/office/office-cad-screen.jpg', alt: 'Detailed drawing being prepared in CAD', focus: '45% 50%' },
  { src: '/images/workshop/fabrication-welding-hd.jpg', alt: 'A welder at work on steel sections in the workshop', focus: '60% 22%' },
  { src: '/images/industry/saf-structural-erection-hd.webp', alt: 'Structural steel erection', focus: '50% 35%' },
  { src: '/images/industry/saf-furnace-tapping-hd.webp', alt: 'Furnace in operation at commissioning', focus: '50% 40%' },
]

const pad = (n) => String(n).padStart(2, '0')
// "OUR EXECUTION LIFECYCLE" → "Our Execution Lifecycle"
const titleCase = (s) =>
  s
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && w === 'to' ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')

export default function HomeLifecycle() {
  const reduce = useReducedMotion()
  const trackRef = useRef(null)
  const shown = useInView(trackRef, { once: true, margin: '0px 0px -20% 0px' })
  const on = reduce || shown

  // "Concept to Commissioning" → the last word in blue
  const words = titleCase(LIFECYCLE.heading).split(' ')
  const last = words.pop()

  const rise = (delay = 0) =>
    reduce
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '0px 0px -10% 0px' },
          transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay },
        }

  return (
    <section className="lcx" id="lifecycle" aria-labelledby="life-h">
      <div className="frame">
        <motion.div className="lcx-head" {...rise()}>
          <p className="lcx-label">
            <span className="lcx-label-dot" aria-hidden="true" />
            {titleCase(LIFECYCLE.label)}
          </p>
          <h2 className="lcx-title" id="life-h">
            {words.join(' ')} <span>{last}</span>
          </h2>
          <p className="lcx-sub">{LIFECYCLE.text}</p>
        </motion.div>

        <ol className={`lcx-steps ${on ? 'is-on' : ''}`} ref={trackRef} style={{ '--n': STAGES.length }}>
          {/* the track and the orange line that draws along it */}
          <span className="lcx-track" aria-hidden="true">
            <i className="lcx-fill" />
          </span>

          {STAGES.map((s, i) => (
            <li key={s.title} className="lcx-step" style={{ '--i': i }}>
              <span className="lcx-node" aria-hidden="true">
                {pad(i + 1)}
              </span>
              <motion.article className="lcx-card" {...rise(0.08 * i)}>
                <div className="lcx-media">
                  <Img src={PHOTOS[i].src} alt={PHOTOS[i].alt} loading="lazy" decoding="async" style={{ objectPosition: PHOTOS[i].focus }} />
                  <span className="lcx-chip">Stage {pad(i + 1)}</span>
                </div>
                <div className="lcx-copy">
                  <h3 className="lcx-name">{s.title}</h3>
                  <p className="lcx-text">{s.text}</p>
                </div>
              </motion.article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
