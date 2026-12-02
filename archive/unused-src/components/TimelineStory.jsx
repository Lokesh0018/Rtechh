import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { milestoneIcon } from './milestoneIcons.js'

/* Desktop milestones in an "our story" layout: a glowing line rises in steps across
   the top with a dot per milestone; under each dot sits a column with a line icon,
   the year, the milestone and its detail. On entering view the line draws left to
   right, each dot pops as the line reaches it, a guide drops to its column, the icon
   draws itself and the text rises in. Then a spark keeps travelling along the line. */

const CHART_H = 130
const PAD = 14
// rising profile (0 = low, 1 = high): a steady climb with the latest milestone highest
const RISE = [0.04, 0.22, 0.34, 0.5, 0.62, 0.68, 1]
const DRAW = 6 // seconds for the whole line: a slow, steady draw to the last milestone

export default function TimelineStory({ items }) {
  const reduce = useReducedMotion()
  const wrapRef = useRef(null)
  const cometRef = useRef(null)
  const inView = useInView(wrapRef, { once: true, margin: '0px 0px -18% 0px' })
  const on = reduce || inView
  const [w, setW] = useState(1200)

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  const n = items.length
  const pts = items.map((_, i) => {
    const v = RISE[i] ?? i / Math.max(1, n - 1)
    return [((i + 0.5) * w) / n, CHART_H - PAD - v * (CHART_H - PAD * 2)]
  })
  const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  // time at which the drawing line reaches each dot
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]))
  const total = segs.reduce((a, b) => a + b, 0) || 1
  let run = 0
  const at = pts.map((_, i) => {
    if (i) run += segs[i - 1]
    return (run / total) * DRAW
  })

  // a spark keeps travelling along the finished line
  useEffect(() => {
    const el = cometRef.current
    if (!el || reduce || !on) return
    const L = el.getTotalLength()
    el.style.strokeDasharray = `46 ${L}`
    // slow, constant speed all the way past the last dot, then a short rest before the next run
    const anim = el.animate(
      [
        { offset: 0, strokeDashoffset: 46 },
        { offset: 0.88, strokeDashoffset: -L },
        { offset: 1, strokeDashoffset: -L },
      ],
      {
        duration: 9000,
        delay: DRAW * 1000 + 600,
        iterations: Infinity,
        easing: 'linear',
      },
    )
    return () => anim.cancel()
  }, [on, reduce, w])

  return (
    <div ref={wrapRef} className={`ats ${on ? 'is-in' : ''}`}>
      <svg className="ats-chart" width={w} height={CHART_H} viewBox={`0 0 ${w} ${CHART_H}`} aria-hidden="true">
        <defs>
          <linearGradient id="ats-grad" x1="0" y1="0" x2={w} y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#1082cc" />
            <stop offset="0.7" stopColor="#5aaee6" />
            <stop offset="0.86" stopColor="#d5dee8" />
            <stop offset="1" stopColor="#f59a23" />
          </linearGradient>
          <filter id="ats-glow" x="-5%" y="-40%" width="110%" height="180%">
            <feGaussianBlur stdDeviation="4" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* guides dropping from each dot to its column */}
        {pts.map(([x, y], i) => (
          <motion.line
            key={`g${i}`}
            className="ats-guide"
            x1={x}
            y1={y + 8}
            x2={x}
            y2={CHART_H}
            initial={reduce ? false : { pathLength: 0 }}
            animate={on ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut', delay: reduce ? 0 : at[i] + 0.1 }}
          />
        ))}
        <path d={d} className="ats-track" />
        <motion.path
          d={d}
          className="ats-line"
          filter="url(#ats-glow)"
          initial={reduce ? false : { pathLength: 0 }}
          animate={on ? { pathLength: 1 } : { pathLength: 0 }}
          transition={{ duration: reduce ? 0 : DRAW, ease: 'linear' }}
        />
        {!reduce && <path ref={cometRef} d={d} className="ats-comet" />}
        {pts.map(([x, y], i) => (
          <g key={`d${i}`} className={`ats-dot ${i === n - 1 ? 'is-last' : ''}`} style={{ '--d': `${reduce ? 0 : at[i]}s` }} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <circle className="ats-dot-burst" r="7" />
            <circle className="ats-dot-core" r="6.5" />
          </g>
        ))}
      </svg>

      <ol className="ats-cols">
        {items.map((m, i) => {
          const Icon = milestoneIcon(m.tag)
          return (
            <li key={m.year + m.tag} className={`ats-col ${i === n - 1 ? 'is-last' : ''}`} style={{ '--d': `${reduce ? 0 : at[i] + 0.25}s` }}>
              <span className="ats-icon" aria-hidden="true">
                <Icon size={24} strokeWidth={1.4} />
              </span>
              <p className="ats-year">{m.year}</p>
              <p className="ats-tag">{m.tag}</p>
              <h3 className="ats-title">{m.title}</h3>
              {m.text && <p className="ats-text">{m.text}</p>}
              {m.points && (
                <ul className="ats-points">
                  {m.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
