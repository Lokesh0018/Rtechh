import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Counter from '../../components/ui/Counter.jsx'
import { EASE, Label } from '../../components/ui/Reveal.jsx'
import './AboutPositioning.css'

/* About page — "Engineering excellence & industry positioning".
   A heading, then a photo card beside one short, plain paragraph about the company
   (key facts in bold). The card steps through real site photos by itself, pausing
   while pointed at. Below, the key highlights as white cards on a dark strip.
   All wording comes from the page data. */

const STEP_MS = 1200 // how long each photo shows (was 4500, then 2000; asked to move fast)
// highlight figures count up quickly, again on every visit
const FAST = { duration: 1, ease: [0.33, 1, 0.68, 1], repeat: true, margin: '0px 0px -4% 0px' }

const rise = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.8, ease: EASE, delay },
})

const pad = (n) => String(n).padStart(2, '0')

// "plain **bold** plain" → text with the marked parts in <strong>
const withBold = (text) => text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))

export default function AboutPositioning({ positioning, highlights }) {
  const reduce = useReducedMotion()
  const uid = useId()
  const splitRef = useRef(null)
  const inView = useInView(splitRef, { amount: 0.35 })
  const [active, setActive] = useState(0)
  const [hold, setHold] = useState(false) // paused while the photo is pointed at

  const steps = positioning.photos
  const total = steps.length
  const running = !hold && inView && !reduce

  useEffect(() => {
    if (!running) return
    const t = setTimeout(() => setActive((a) => (a + 1) % total), STEP_MS)
    return () => clearTimeout(t)
  }, [running, active, total])

  // key highlights: each line becomes a big figure over a short caption, all taken
  // from the highlight strings (a line that does not match is shown as it is)
  const items = highlights.items
  const range = /([\d.]+)\s*MVA\s*to\s*([\d.]+)\s*MVA/i.exec(items[0] || '')
  const places = (items[5] || '')
    .replace(/^Project experience across\s*/i, '')
    .replace(/,?\s*and\s+/i, ', ')
    .split(/,\s*/)
    .filter(Boolean)
  const decimals = (s) => (s.split('.')[1] || '').length
  // the line without its leading words, starting with a capital
  const after = (s = '', lead) => {
    const t = s.startsWith(lead) ? s.slice(lead.length).trim() : s
    return t.charAt(0).toUpperCase() + t.slice(1)
  }
  const words = (s) => <span className="khl-words">{s}</span>

  const cards = [
    {
      key: 'range',
      caption: 'SAF Design Experience Range',
      figure: range ? (
        <>
          <Counter to={Number(range[1])} decimals={decimals(range[1])} {...FAST} />
          <span className="khl-dash">–</span>
          <Counter to={Number(range[2])} decimals={decimals(range[2])} {...FAST} />
          <span className="khl-unit">MVA</span>
        </>
      ) : (
        words(items[0])
      ),
    },
    // (the "5 Products" and "Precision" cards were removed: asked for)
    { key: 'execution', caption: after(items[2], 'Concept to Commissioning'), figure: words('Concept → Comm.') },
    { key: 'quality', caption: after(items[3], 'Micro-level'), figure: words('Micro-level') },
    {
      key: 'places',
      caption: places.join(', '),
      // phones: a short line instead of all eight names (asked for: simple on mobile)
      short: places.length > 3 ? `${places.slice(0, 3).join(', ')} & more` : '',
      figure: (
        <>
          <Counter to={places.length} {...FAST} />
          <span className="khl-unit">Countries</span>
        </>
      ),
    },
  ]
  const now = steps[active]

  return (
    <>
    <section className="apx" aria-labelledby={`${uid}-h`}>
      <div className="frame">
        <div className="apx-head">
          <Label>SINCE DECEMBER 2011</Label>
          <motion.h2 id={`${uid}-h`} className="apx-title" {...rise(reduce, 0.05)}>
            Engineering Excellence <span className="apx-title-soft">&amp; Industry Positioning</span>
          </motion.h2>
        </div>

        <div ref={splitRef} className="apx-split">
          {/* photo card: steps through real site photos */}
          <motion.figure
            className="apx-card"
            onMouseEnter={() => setHold(true)}
            onMouseLeave={() => setHold(false)}
            {...rise(reduce, 0.1)}
          >
            {steps.map((s, i) => (
              <img
                key={s.image}
                src={s.image}
                alt={i === active ? s.imageAlt : ''}
                aria-hidden={i === active ? undefined : 'true'}
                className={i === active ? 'is-on' : ''}
                loading="lazy"
                decoding="async"
              />
            ))}
            <span className="apx-card-shade" aria-hidden="true" />
            <span className="apx-card-tag">{highlights.label}</span>
            <Link to="/gallery" className="apx-card-more" aria-label="See more site photos in the gallery">
              <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden="true" />
            </Link>
            <figcaption className="apx-card-cap">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={active}
                  className="apx-card-cap-in"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <span className="apx-card-step">
                    {pad(active + 1)} of {pad(total)}
                  </span>
                  <span className="apx-card-title">{now.imageAlt}</span>
                </motion.span>
              </AnimatePresence>
              {/* (the row of progress lines under the caption was removed: asked for) */}
            </figcaption>
          </motion.figure>

          {/* everything about the company in one short, plain paragraph */}
          <motion.p className={`apx-summary${positioning.summaryShort ? ' is-long' : ''}`} {...rise(reduce, 0.18)}>
            {withBold(positioning.summary)}
          </motion.p>
          {/* phones: the short version only (asked for: no long text on mobile) */}
          {positioning.summaryShort && (
            <motion.p className="apx-summary is-short" {...rise(reduce, 0.18)}>
              {withBold(positioning.summaryShort)}
            </motion.p>
          )}
        </div>

      </div>
    </section>

    {/* key highlights: white cards on a dark strip, the big figure with its caption under it */}
    <section className="khl" aria-labelledby={`${uid}-k`}>
      <div className="frame">
        <h2 id={`${uid}-k`} className="khl-title">
          {highlights.title}
          <span className="khl-sub">
            <span className="khl-dot" aria-hidden="true">· </span>
            {highlights.label}
          </span>
        </h2>
        <dl className="khl-row">
          {cards.map((c, i) => (
            <motion.div key={c.key} className="khl-card" {...rise(reduce, 0.05 + (i % 3) * 0.07 + Math.floor(i / 3) * 0.08)}>
              <div className="khl-text">
                <dt className="khl-caption">
                  <span className={c.short ? 'khl-long' : undefined}>{c.caption}</span>
                  {c.short && <span className="khl-short">{c.short}</span>}
                </dt>
                <dd className="khl-figure">{c.figure}</dd>
              </div>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
    </>
  )
}
