import { motion, useReducedMotion } from 'framer-motion'
import { LIFECYCLE } from '../../data/home.js'
import './Lifecycle.css'

/* Execution lifecycle (home), in the style of the client's example picture: a
   centred heading (short orange line, orange label, title, one line), then the
   five main stages as wide bands that alternate sides — on one side the stage's
   big grey number, a short orange bar, its name and one line; on the other a photo
   reaching the screen's edge, cut with a slanted edge, an orange stripe along it.
   (The example's small line icons are left out, as with the site's other cards.)
   (Earlier versions: backups/lifecycle-arc-2026-11-23 — round photos on a line —,
   lifecycle-accordion-2026-11-23, lifecycle-etsl-2026-11-23 and
   lifecycle-zigzag-2026-11-19.) */

const STAGES = LIFECYCLE.stages

// one R TECHH photo per stage, in stage order (the first two are R TECHH's own
// office); `focus` keeps the subject in the wide band
const PHOTOS = [
  // his hand and pen on the drawings, not his face (asked for)
  { src: '/images/office/office-drawing-markup-hd.jpg', alt: 'Engineer marking up a client’s drawings', focus: '62% 48%' },
  // the whole computer with the drawing on it, not the engineer's head (asked for):
  // the same office photo cut to the monitor and the desk beside it
  { src: '/images/office/office-cad-screen.jpg', alt: 'Detailed drawing being prepared in CAD', focus: '45% 50%' },
  // the welder photo the user supplied (2026-11-25), in place of saw_welding.jpg; it is
  // upright, so the band shows the welder and the arc (the upper part)
  { src: '/images/workshop/fabrication-welding-hd.jpg', alt: 'A welder at work on steel sections in the workshop', focus: '60% 19%' },
  { src: '/images/industry/saf-structural-erection-hd.jpg', alt: 'Structural steel erection', focus: '50% 30%' },
  // upright photo in the same wide panel as the other four (asked for, 2026-12-01: a
  // narrower "zoomed out" panel was tried the same day and turned down); framed on the
  // flame and the ladle under it
  { src: '/images/industry/saf-furnace-tapping-hd.jpg', alt: 'Furnace in operation at commissioning', focus: '50% 38%' },
]

const pad = (n) => String(n).padStart(2, '0')
// "CONCEPT TO COMMISSIONING" → "Concept to Commissioning"
const titleCase = (s) =>
  s
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && w === 'to' ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')

export default function Lifecycle() {
  const reduce = useReducedMotion()
  // each band's parts come in as it scrolls into view (quick), every time
  const enter = (from = {}, delay = 0) =>
    reduce
      ? { initial: false }
      : {
          initial: { opacity: 0, ...from },
          whileInView: { opacity: 1, x: 0, y: 0 },
          viewport: { once: false, amount: 0.3 },
          transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay },
        }

  return (
    <section className="lcf" id="lifecycle" aria-labelledby="life-h">
      <motion.div className="frame lcf-head" {...enter({ y: 16 })}>
        <span className="lcf-line" aria-hidden="true" />
        <p className="lcf-label">{LIFECYCLE.label}</p>
        <h2 className="lcf-title" id="life-h">
          {titleCase(LIFECYCLE.heading)}
        </h2>
        <p className="lcf-sub">{LIFECYCLE.text}</p>
      </motion.div>

      <ol className="lcf-list">
        {STAGES.map((s, i) => {
          const flip = i % 2 === 1 // photo on the left
          return (
            <li key={s.title} className={`lcf-band${flip ? ' is-flip' : ''}`}>
              <motion.div className="lcf-copy" {...enter({ y: 14 }, 0.05)}>
                <span className="lcf-no">{pad(i + 1)}</span>
                <span className="lcf-bar" aria-hidden="true" />
                <div>
                  <h3 className="lcf-name">{s.title}</h3>
                  <p className="lcf-text">{s.text}</p>
                </div>
              </motion.div>
              <motion.div className={`lcf-media${PHOTOS[i].zoomOut ? ' is-zoomout' : ''}`} {...enter({ x: flip ? -48 : 48 })}>
                <img src={PHOTOS[i].src} alt={PHOTOS[i].alt} loading="lazy" decoding="async" style={{ objectPosition: PHOTOS[i].focus }} />
                <i className="lcf-stripe" aria-hidden="true" />
              </motion.div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
