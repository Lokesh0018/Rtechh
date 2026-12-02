import { motion, useInView, useReducedMotion } from 'framer-motion'
import { Building2, ChartColumnIncreasing, FileText, Globe, Handshake, Layers, Settings } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { EASE } from '../../components/ui/Reveal.jsx'
import SplitHeading from '../../components/ui/SplitHeading.jsx'
import './AboutTimeline.css'

/* About — "Our Journey": the milestones on a glowing orange line that rises from
   the bottom left to the top right, made to look like the client's own design
   (asked for: like that picture). Night-blue ground with a real dusk photo of a
   plant along the bottom. Every
   milestone has a dot on the line, an orange stem up to its year in an orange
   framed box, and above it a card held by a thin bracket: an icon box, the title
   and the details. The movement is unchanged (asked for): every time the section
   comes in, the line draws itself from the left at an even pace and each
   milestone rises into place as the line reaches it; off screen it resets.
   Narrow screens (phones, tablets): the same design, only smaller (asked for,
   2026-11-27).
   Earlier layouts are in backups/timeline-rocket-2026-11-19,
   backups/timeline-carousel_2026-11-15 and backups/timeline_2026-11-13. */

const WIDE = 1180 // from this width up the milestones sit on the rising line
const BOT = 0.07 // line height at the left edge, as a share of the section height
const MAX_RISE = 0.62 // the most the line climbs, as a share of the section height
const POW = 1.7 // the line gets steeper towards the right
const STEM = 46 // dot on the line → bottom of the year box
const PILL = 84 // width of the year box
const BR = 24 // the bracket's indent: the card's content starts this far in
const OFF = BR + PILL / 2 // a card's left edge sits this far left of its dot
const GAP = 14 // space between neighbouring cards
const TOP = 0.17 // the highest card keeps this share of the height free above it (as in the design)
const DRAW = 5 // seconds the line takes to draw itself, left to right, at an even pace
const START = 0.3 // seconds before it starts
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

// the dusk plant scene, cut from the client's design (the parts with nothing drawn
// over them): the low plants along the bottom (1240 × 249, its top 182px below the
// scene's top) and the lit plant on the right (432 × 431); the whole scene is
// 1672 × 431 at scale 1
const SCENE = { w: 1672, h: 431, lw: 1240, lh: 249, rw: 432 }

// orange icons as in the design: solid where the shape reads well filled (gear,
// document, layers), thick lines for the rest (a filled building, handshake,
// globe or bar chart turns into a blob)
const ICONS = {
  founded: Building2,
  equipment: Settings,
  epc: FileText,
  export: Globe,
  design: Layers,
  order: Handshake,
  growth: ChartColumnIncreasing,
}
const LINE_ICONS = new Set(['growth', 'founded', 'order', 'export'])

// size of an element, kept up to date
function useSize(ref) {
  const [s, setS] = useState({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setS({ w: el.clientWidth, h: el.clientHeight })
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return s
}

export default function AboutTimeline({ legacy }) {
  const reduce = useReducedMotion()
  const items = legacy.items
  const n = items.length
  const plotRef = useRef(null)
  const viewRef = useRef(null)
  const headRef = useRef(null)
  const itemRefs = useRef([])
  const { w, h } = useSize(viewRef)
  // plays every time the section comes on screen; once it has gone off screen it
  // quietly resets, ready to play again
  const inView = useInView(viewRef, { amount: 0.3 })
  const wide = w >= WIDE
  // card heights and the heading's corner, read after each layout
  const [fit, setFit] = useState({ hs: [], hr: 0, hb: 0 })

  // (phones and tablets used to show one card at a time sliding along a straight line;
  // since 2026-11-27 they show the laptop design instead — see the narrow layout
  // below. The sliding version is in backups/timeline-phone-cards_2026-11-27.)
  // Phones: the line is drawn at laptop-like size, about three screens wide (all seven
  // side by side on one screen were crowded: asked for, 2026-11-27), and the view
  // moves along with the line as it draws — each milestone comes in, then the view
  // moves on to the next. A swipe takes over by hand.
  const pan = !wide && w > 0 && w < 600
  const V = pan ? Math.round(clamp(w * 3, 900, 1150)) : w

  useEffect(() => {
    const el = viewRef.current
    if (!pan || !el) return
    el.scrollLeft = 0
    if (!inView || reduce) return
    let raf = 0
    let stopped = false
    const stop = () => {
      stopped = true
    }
    el.addEventListener('touchstart', stop, { passive: true })
    const t0 = performance.now()
    const tick = (now) => {
      if (stopped) return
      const t = (now - t0) / 1000
      const tip = V * clamp((t - START) / DRAW, 0, 1) // where the drawing line has got to
      el.scrollLeft = clamp(tip - 0.62 * w, 0, V - w)
      if (t < START + DRAW + 0.3) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('touchstart', stop)
    }
  }, [pan, inView, reduce, V, w])

  useLayoutEffect(() => {
    if (!plotRef.current || !w) return
    const hs = itemRefs.current.map((el) => el?.offsetHeight || 0)
    let hr = 0
    let hb = 0
    if (wide) {
      const base = plotRef.current.getBoundingClientRect()
      const kids = headRef.current ? [...headRef.current.children].filter((c) => !c.hidden) : []
      hr = Math.max(0, ...kids.map((c) => c.getBoundingClientRect().right - base.left))
      hb = Math.max(0, ...kids.map((c) => c.getBoundingClientRect().bottom - base.top))
    }
    const same = hs.length === fit.hs.length && hs.every((v, i) => v === fit.hs[i]) && hr === fit.hr && hb === fit.hb
    if (!same) setFit({ hs, hr, hb })
  })

  // where everything goes on wide screens: cards spread from the left edge to the
  // right edge; the line climbs as far as it can without a card hitting the top or
  // the heading
  let layout = null
  if (wide && h) {
    const edge = Math.round(Math.min(64, Math.max(24, w * 0.035)))
    const step = (w - 2 * edge + GAP) / n
    const bw = step - GAP
    const y0 = h - h * BOT
    const xs = items.map((_, i) => edge + OFF + i * step)
    let rise = h * MAX_RISE
    xs.forEach((x, i) => {
      const k = Math.pow(x / w, POW)
      const clear = x - OFF < fit.hr + 16 ? fit.hb + 26 : h * TOP
      const lim = (y0 - STEM - (fit.hs[i] || 0) - clear) / k
      if (k > 0 && lim < rise) rise = lim
    })
    rise = Math.max(0, rise)
    const yAt = (x) => y0 - rise * Math.pow(Math.min(1, Math.max(0, x / w)), POW)
    const pins = xs.map((x) => {
      const y = yAt(x)
      return { x, y, left: x - OFF, bottom: h - (y - STEM) }
    })
    let d = ''
    for (let k = 0; k <= 80; k++) {
      const x = (w * k) / 80
      d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${yAt(x).toFixed(1)}`
    }
    // the plant scene's scale: as large as it can be while the lit plant's towers
    // stay below the line, as in the design
    let k = Math.min(1.2, w / SCENE.w)
    for (; k > 0.3; k -= 0.02) {
      const rw = SCENE.rw * k
      const top = h - SCENE.h * k
      if (top >= yAt(w - rw * 0.42) + 22 && top + 25 * k >= yAt(w - rw * 0.75) + 22) break
    }
    layout = { bw, pins, d, k }
  }

  // narrow screens (phones, tablets): exactly the laptop design, smaller (asked for,
  // 2026-11-27: "laptop view lo elaaga vuudho alane", all the cards on the one line
  // — an earlier try that put every other card under the line was turned down). The
  // same rising orange line, every milestone's dot, stem, year box, bracket and card
  // above the line, side by side; only the sizes are smaller (aboutTimeline.css).
  if (!wide && w) {
    const pill = 58 // year box width
    const br = 10 // the bracket's indent
    const gap = 8
    const stem = 22
    const e = 14
    const step = (V - 2 * e + gap) / n
    const bw = step - gap
    const off = br + pill / 2
    const xs = items.map((_, i) => e + off + i * step)
    const R = clamp(V * 0.3, 70, 230) // how far the line climbs
    const f = (x) => R * Math.pow(clamp(x / V, 0, 1), POW)
    const bottom = 28
    let top = 0
    xs.forEach((x, i) => {
      top = Math.max(top, stem + (fit.hs[i] || 0) + f(x))
    })
    const H = Math.ceil(top + bottom + 6)
    const y0 = H - bottom
    const yAt = (x) => y0 - f(x)
    const pins = xs.map((x) => {
      const y = yAt(x)
      return { x, y, up: true, stem, left: x - off, bottom: H - (y - stem) }
    })
    let d = ''
    for (let k = 0; k <= 60; k++) {
      const x = (V * k) / 60
      d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${yAt(x).toFixed(1)}`
    }
    layout = { bw, pins, d, H, vw: V, pill, br, k: Math.max(0.5, w / SCENE.w) }
  }

  // the timeline's own size (wider than the screen on phones)
  const PW = layout?.vw || w
  const PH = layout?.H || h

  return (
    <section
      className={`atl rmp${wide ? ' is-wide' : ''}${pan ? ' is-pan' : ''}${inView || reduce ? ' is-in' : ''}`}
      style={{ '--draw': `${DRAW}s`, '--start': `${START}s`, '--pill': `${wide ? PILL : layout?.pill || 38}px`, '--br': `${wide ? BR : layout?.br || 4}px` }}
      aria-labelledby="atl-h"
    >
      {/* the dusk scene from the client's design: a charcoal sky with dark clouds,
          an orange sunset glow on the right, the low plants along the bottom and
          the lit plant on the right below the line (the orange streak in the top
          right corner was removed: asked for). Where the screen is wider than the
          scene, a mirrored copy of the low plants fills the left. */}
      <span className="rmp-clouds" aria-hidden="true" />
      <span className="rmp-scene" aria-hidden="true" style={{ '--k': layout ? layout.k : Math.max(0.5, w / SCENE.w) }}>
        <span className="rmp-scene-fill" />
        <span className="rmp-scene-plate">
          <img className="rmp-scene-low" src="/images/about/journey-dusk-left-hd.jpg" alt="" />
          <img className="rmp-scene-lit" src="/images/about/journey-dusk-right.jpg" alt="" />
        </span>
      </span>

      <div ref={headRef} className="frame atl-top">
        <motion.p
          className="atl-label"
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          {legacy.label}
        </motion.p>
        <SplitHeading text={legacy.title} className="atl-h2" accentLast={1} breakAfter={1} as="h2" />
        <span id="atl-h" hidden>
          {legacy.title}
        </span>
        <motion.p
          className="atl-sub"
          initial={reduce ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}
        >
          {legacy.text}
        </motion.p>
      </div>

      {/* the view: the screen's width; on phones the timeline inside is wider and
          the view moves along it (see above) */}
      <div ref={viewRef} className="rmp-view">
      <div ref={plotRef} className="rmp-plot" style={layout?.H ? { height: layout.H, width: PW } : undefined}>
        {layout && (
          <svg className="rmp-path" width={PW} height={PH} viewBox={`0 0 ${PW} ${PH}`} aria-hidden="true" focusable="false">
            <defs>
              {/* the line, as in the design: a hot pale core in an orange glow, faint
                  at the far left, fading again past the last milestone */}
              <linearGradient id="rmp-fade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={PW} y2="0">
                <stop offset="0" stopColor="#fff" stopOpacity="0.1" />
                <stop offset="0.1" stopColor="#fff" stopOpacity="1" />
                <stop offset="0.9" stopColor="#fff" stopOpacity="1" />
                <stop offset="1" stopColor="#fff" stopOpacity="0.35" />
              </linearGradient>
              <mask id="rmp-mask" maskUnits="userSpaceOnUse" x="-20" y="-20" width={PW + 40} height={PH + 40}>
                <rect x="-20" y="-20" width={PW + 40} height={PH + 40} fill="url(#rmp-fade)" />
              </mask>
            </defs>
            <g mask="url(#rmp-mask)">
              <path d={layout.d} className="rmp-glow" />
              <path d={layout.d} className="rmp-line" />
              <path d={layout.d} className="rmp-core" />
            </g>
            {layout.pins.map((p) => (
              <g key={p.x}>
                <line x1={p.x} y1={p.y} x2={p.x} y2={p.y - (p.stem || STEM)} className="rmp-stem" />
                <circle cx={p.x} cy={p.y} r={wide ? 8 : 5} className="rmp-pin" />
              </g>
            ))}
          </svg>
        )}

        <ol className="rmp-list">
          {items.map((m, i) => {
            const p = layout?.pins[i]
            const Icon = ICONS[m.icon] || Building2
            return (
              <li
                key={m.year + m.title}
                ref={(el) => (itemRefs.current[i] = el)}
                className="rmp-item"
                style={
                  p
                    ? // each milestone appears as the line reaches its dot
                      { left: p.left, bottom: p.bottom, width: layout.bw, '--d': `${(START + DRAW * (p.x / PW)).toFixed(2)}s` }
                    : { '--d': `${i * 0.06}s` }
                }
              >
                <div className="rmp-body">
                  <span className="rmp-icon" aria-hidden="true">
                    {LINE_ICONS.has(m.icon) ? (
                      <Icon className="rmp-icon-svg" strokeWidth={2.4} />
                    ) : (
                      <Icon className="rmp-icon-svg is-solid" fill="currentColor" strokeWidth={1.7} />
                    )}
                  </span>
                  <h3 className="rmp-title">{m.title}</h3>
                  {m.text && <p className="rmp-text">{m.text}</p>}
                  {m.points?.length > 0 && (
                    <ul className="rmp-points">
                      {m.points.map((pt) => (
                        <li key={pt}>{pt}</li>
                      ))}
                    </ul>
                  )}
                </div>
                <p className="rmp-when">{m.year}</p>
              </li>
            )
          })}
        </ol>
      </div>
      </div>
    </section>
  )
}
