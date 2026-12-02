import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Box, Expand, FileText, HardHat, Ruler, Thermometer } from 'lucide-react'
import { useRef, useState } from 'react'
import Lightbox from './Lightbox.jsx'
import { Label } from './Reveal.jsx'
import SplitHeading from './SplitHeading.jsx'
import './engineeringWorkflow.css'

/* The 4-stage workflow as process arrows: a track fills with scroll and each stage
   lights up as the fill reaches it. Below it, the engineering drawing is "plotted"
   onto the page and can be switched between print and blueprint views. */

const ICONS = [Thermometer, Box, Ruler, HardHat]

export function EngineeringWorkflow({ workflow, children }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const stages = workflow.stages
  const n = stages.length
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 78%', 'end 62%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })
  const [lit, setLit] = useState(reduce ? n : 0)
  // a stage lights when the (smoothed) fill reaches its node
  useMotionValueEvent(fill, 'change', (v) => {
    if (reduce) return
    const k = Math.min(n, Math.floor(v * (n - 1) + 1.02))
    setLit(v <= 0.001 ? 0 : k)
  })

  return (
    <section className="ewf" aria-labelledby="ewf-h">
      <div className="ewf-bg" aria-hidden="true" />
      <div className="frame">
        <Label>{workflow.label}</Label>
        <div id="ewf-h">
          <SplitHeading text={workflow.title} className="ewf-title" accentLast={2} />
        </div>

        <div ref={ref} className="ewf-flow" style={{ '--n': n }}>
          <span className="ewf-track" aria-hidden="true">
            <motion.span className="ewf-fill" style={{ '--p': reduce ? 1 : fill }} />
          </span>
          <ol className="ewf-stages">
            {stages.map((s, i) => {
              const Icon = ICONS[i] || Box
              return (
                <li key={s.n} className={`ewf-stage ${i < lit ? 'is-lit' : ''}`} style={{ '--i': i }}>
                  <span className="ewf-node" aria-hidden="true">
                    <Icon size={20} strokeWidth={1.7} />
                  </span>
                  <div className="ewf-card">
                    <div className="ewf-card-in">
                      <h3>{s.title}</h3>
                      <p className="ewf-text">{s.text}</p>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
        {children}
      </div>
    </section>
  )
}

export function DrawingViewer({ src, alt }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -20% 0px' })
  const [mode, setMode] = useState('print')
  const [open, setOpen] = useState(null)
  const plot = { duration: 2.4, ease: [0.65, 0, 0.35, 1] }

  return (
    <div className="dvx" ref={ref}>
      <div className="dvx-bar">
        <p className="dvx-title">
          <FileText size={15} aria-hidden="true" />
          {alt}
        </p>
        <div className="dvx-tools">
          <div className="dvx-toggle" role="group" aria-label="Drawing view">
            {[
              ['print', 'PRINT'],
              ['blueprint', 'BLUEPRINT'],
            ].map(([id, label]) => (
              <button key={id} type="button" aria-pressed={mode === id} className={mode === id ? 'is-on' : ''} onClick={() => setMode(id)}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" className="dvx-full" onClick={() => setOpen(0)} aria-label="Open the drawing full screen">
            <Expand size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className={`dvx-stage is-${mode}`}>
        <div className="dvx-frame">
          <motion.div
            className="dvx-plot"
            initial={reduce ? false : { clipPath: 'inset(0% 100% 0% 0%)' }}
            animate={seen || reduce ? { clipPath: 'inset(0% 0% 0% 0%)' } : undefined}
            transition={plot}
          >
            <img src={src} alt={alt} loading="lazy" />
          </motion.div>
          {/* the plotter head that "prints" the drawing */}
          {!reduce && (
            <motion.span
              className="dvx-head"
              aria-hidden="true"
              initial={{ left: '0%', opacity: 0 }}
              animate={seen ? { left: ['0%', '100%'], opacity: [1, 1, 0] } : undefined}
              transition={{ ...plot, opacity: { duration: plot.duration, times: [0, 0.96, 1] } }}
            />
          )}
        </div>
      </div>
      <Lightbox items={[{ src, alt, title: alt }]} index={open} onChange={setOpen} />
    </div>
  )
}
