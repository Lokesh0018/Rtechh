import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EASE } from '../../components/ui/Reveal.jsx'
import './ServiceSections.css'
import './ServiceSimple.css'
import Img, { rsp } from '../../components/ui/Img.jsx'

/* Service page sections (shared by all service pages). Every word, figure and photo
   comes from the service's own data; these components only present it. */

const rise = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.7, ease: EASE, delay },
})

/* =========================================================== WHAT WE DELIVER */
/* Kept simple: the heading and paragraph with one photograph beside them, the
   deliverables as a plain two-column checklist and the standards as plain tags.
   (The metrics panel, its consult button, the item counter and the long standards
   paragraph were removed: the hero already shows the key figures.) */
export function ServiceDeliver({ s }) {
  const reduce = useReducedMotion()
  const photo = s.deliverPhoto || (s.spotlight ? { src: s.spotlight.image, alt: s.spotlight.title } : s.heroStrips?.[1])
  // phones show only the opening of the first paragraph (asked for: no long text on
  // mobile): its first sentence, and the next one too if the first is very short.
  const sentences = (s.body[0] || '').split(/(?<=[a-z)]\.)\s+(?=[A-Z])/)
  const short = sentences[0].length < 110 && sentences[1] ? `${sentences[0]} ${sentences[1]}` : sentences[0]
  return (
    <section className="sds">
      <div className="frame">
        <div className={`sds-top${photo ? '' : ' is-solo'}`}>
          <div>
            <motion.p className="sds-eyebrow" {...rise(reduce)}>
              WHAT WE DELIVER
            </motion.p>
            <motion.h2 className="sds-title" {...rise(reduce, 0.05)}>
              {s.whatTitle}
            </motion.h2>
            {s.body.map((p) => (
              <motion.p key={p.slice(0, 24)} className="sds-body is-long" {...rise(reduce, 0.1)}>
                {p}
              </motion.p>
            ))}
            {short && (
              <motion.p className="sds-body is-short" {...rise(reduce, 0.1)}>
                {short}
              </motion.p>
            )}
          </div>
          {photo && (
            <motion.figure className="sds-photo" {...rise(reduce, 0.12)}>
              <Img src={photo.src} alt={photo.alt} loading="lazy" style={photo.focus ? { objectPosition: photo.focus } : undefined} />
            </motion.figure>
          )}
        </div>

        <div className="sds-lists">
          <motion.div {...rise(reduce)}>
            <h3 className="sds-h3">{s.checklistTitle}</h3>
            <ul className="sds-checks">
              {s.checklist.map((c) => (
                <li key={c}>
                  <span className="sds-tick" aria-hidden="true">
                    <Check size={13} strokeWidth={3} />
                  </span>
                  {c}
                </li>
              ))}
            </ul>
          </motion.div>
          {s.compliance && (
            <motion.div {...rise(reduce, 0.08)}>
              <h3 className="sds-h3">{s.compliance.title}</h3>
              <ul className="sds-tags">
                {s.compliance.standards.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}

/* =============================================================== FEATURES */
/* Plain white cards: title and short text. */
export function ServiceFeatures({ features }) {
  const reduce = useReducedMotion()
  return (
    <section className="sdf">
      <div className="frame">
        <ul className="sdf-grid">
          {features.map((f, i) => (
            <motion.li key={f.title} className="sdf-card" {...rise(reduce, (i % 3) * 0.06)}>
              <h3 className="sdf-title">{f.title}</h3>
              <p className="sdf-text">{f.text}</p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ================================================================ PROCESS */
/* A clean, still timeline: centred heading (last words in blue) and subtitle, a thin
   line drawn across with a numbered circle for each stage, and the stage title and
   short text centred under it. Phones: a vertical list with the line down the left. */
/* the steps slide in from the left every time the section comes into view; they
   reset (unseen) only once the list has left the screen completely */
const STEP_IN = {
  hidden: { opacity: 0, x: -60, transition: { duration: 0 } },
  show: (i) => ({ opacity: 1, x: 0, transition: { duration: 0.7, ease: EASE, delay: 0.25 + i * 0.18 } }),
}
const LINE_IN = {
  hidden: { scaleX: 0, scaleY: 0, transition: { duration: 0 } },
  show: { scaleX: 1, scaleY: 1, transition: { duration: 1.1, ease: EASE, delay: 0.15 } },
}

export function ServiceProcess({ process }) {
  const reduce = useReducedMotion()
  const listRef = useRef(null)
  const seen = useInView(listRef, { margin: '0px 0px -15% 0px' })
  const onScreen = useInView(listRef)
  const [play, setPlay] = useState(false)
  useEffect(() => {
    if (seen) setPlay(true)
    else if (!onScreen) setPlay(false)
  }, [seen, onScreen])
  const state = reduce || play ? 'show' : 'hidden'
  const steps = process.steps
  const words = process.title.split(' ')
  const head = words.slice(0, -2).join(' ')
  const tail = words.slice(-2).join(' ')
  return (
    <section className="sdp">
      <div className="frame">
        <motion.p className="sdp-eyebrow" {...rise(reduce)}>
          {process.badge}
        </motion.p>
        <motion.h2 className="sdp-title" {...rise(reduce, 0.05)}>
          {head} <span>{tail}</span>
        </motion.h2>
        {process.sub && (
          <motion.p className="sdp-sub" {...rise(reduce, 0.1)}>
            {process.sub}
          </motion.p>
        )}

        <motion.ol ref={listRef} className="sdp-steps" style={{ '--n': steps.length }} initial={reduce ? false : 'hidden'} animate={state}>
          <motion.span className="sdp-line" aria-hidden="true" variants={LINE_IN} />
          {/* the stages slide in from the left, one after another, following the line */}
          {steps.map((st, i) => (
            <motion.li key={st.title} custom={i} variants={STEP_IN}>
              <span className="sdp-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3>{st.title}</h3>
              <p>{st.text}</p>
            </motion.li>
          ))}
        </motion.ol>
      </div>
    </section>
  )
}

/* =============================================================== SHOWCASE */
/* A featured photo with a filmstrip: auto-advances (progress bar on the active
   thumb), click a thumb to switch with a wipe, expand opens the lightbox. */
export function ServiceShowcase({ gallery, onOpen, lightboxOpen }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '0px 0px -25% 0px' })
  const items = gallery.items
  const [i, setI] = useState(0)
  const [hover, setHover] = useState(false)
  const listRef = useRef(null)
  const byPointer = useRef(false)
  const playing = inView && !hover && !lightboxOpen && !reduce && items.length > 1
  const go = (k) => setI((k + items.length) % items.length)
  /* mouse over (or keyboard focus on) a list card shows its photo straight away */
  const show = (k) => {
    byPointer.current = true
    setI(k)
  }
  const ph = items[i]

  /* keep the active thumb visible inside the strip (never scrolls the page); not
     when the change came from the mouse, so the list never slides under it */
  useEffect(() => {
    const list = listRef.current
    const el = list?.children[i]
    if (byPointer.current) {
      byPointer.current = false
      return
    }
    if (!list || !el) return
    const behavior = reduce ? 'auto' : 'smooth'
    if (list.scrollHeight > list.clientHeight + 2) list.scrollTo({ top: el.offsetTop - (list.clientHeight - el.offsetHeight) / 2, behavior })
    else if (list.scrollWidth > list.clientWidth + 2) list.scrollTo({ left: el.offsetLeft - (list.clientWidth - el.offsetWidth) / 2, behavior })
  }, [i, reduce])

  return (
    <section className="svx-show is-simple" ref={ref}>
      <div className="frame">
        <motion.p className="sds-eyebrow" {...rise(reduce)}>
          {gallery.badge}
        </motion.p>
        <motion.h2 className="sds-title svx-show-title" {...rise(reduce, 0.05)}>
          {gallery.title.split(' ').slice(0, -2).join(' ')} <span>{gallery.title.split(' ').slice(-2).join(' ')}</span>
        </motion.h2>

        <div className="svx-show-grid" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          <div className="svx-feature">
            <div className="svx-feature-media">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.img
                  key={ph.src + i}
                  {...rsp(ph.src, '(max-width: 899px) 100vw, 55vw')}
                  alt={ph.alt}
                  className="svx-feature-img"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                />
              </AnimatePresence>
              <span className="svx-feature-shade" aria-hidden="true" />
              {/* no arrow or zoom buttons: clicking the photo opens it full size */}
              <button type="button" className="svx-feature-open" onClick={() => onOpen(i)} aria-label={`${ph.title}: open photo`} />
            </div>
            <div className="svx-feature-cap">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={i} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18, ease: EASE }}>
                  <span className="svx-feature-tag">{ph.tag}</span>
                  <span className="svx-feature-title">{ph.title}</span>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <ol className="svx-thumbs" ref={listRef}>
            {items.map((t, k) => (
              <li key={t.src + k}>
                <button
                  type="button"
                  className={`svx-thumb ${k === i ? 'is-on' : ''}`}
                  onMouseEnter={() => k !== i && show(k)}
                  onFocus={() => k !== i && show(k)}
                  onClick={() => show(k)}
                  aria-label={`Show ${t.title}`}
                  aria-current={k === i ? 'true' : undefined}
                >
                  <Img src={t.src} alt="" loading="lazy" />
                  <span className="svx-thumb-text">
                    <span className="svx-thumb-tag">{t.tag}</span>
                    <span className="svx-thumb-title">{t.title}</span>
                  </span>
                  {k === i && (
                    <span
                      key={`bar-${i}`}
                      className="svx-thumb-bar"
                      style={{ animationPlayState: playing ? 'running' : 'paused' }}
                      onAnimationEnd={() => go(i + 1)}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

