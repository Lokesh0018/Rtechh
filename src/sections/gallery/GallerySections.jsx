import { AnimatePresence, animate, m as motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { ArrowDown, Expand, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import Counter from '../../components/ui/Counter.jsx'
import { scrollToId } from '../../components/shared/ProjectsHero.jsx'
import { EASE, Label, Reveal } from '../../components/ui/Reveal.jsx'
import SplitHeading from '../../components/ui/SplitHeading.jsx'
import './GallerySections.css'
import Img, { rsp } from '../../components/ui/Img.jsx'

/* Gallery page sections. Every photograph and caption comes from the gallery data. */

/* ------------------------------------------------------------------ header */
/* A straight mosaic of real site photographs (one large tile, three small). Every
   few seconds one tile wipes over to its next photograph; each one drifts slowly. */
const MOSAIC_ORDER = [0, 2, 1, 3]
function HeroMosaic({ photos, captions, reduce }) {
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' })
  const tiles = [0, 1, 2, 3].map((t) => photos.filter((_, k) => k % 4 === t))
  const [idx, setIdx] = useState([0, 0, 0, 0])

  useEffect(() => {
    if (!inView || reduce) return
    let tick = 0
    const t = setInterval(() => {
      const tile = MOSAIC_ORDER[tick++ % 4]
      setIdx((prev) => prev.map((v, k) => (k === tile ? (v + 1) % tiles[k].length : v)))
    }, 2600)
    return () => clearInterval(t)
  }, [inView, reduce]) // eslint-disable-line react-hooks/exhaustive-deps

  const big = tiles[0][idx[0]]
  const cap = captions[big]
  return (
    <div className="gfx-mosaic" ref={ref}>
      {tiles.map((list, k) => {
        const src = list[idx[k]]
        return (
          <motion.div
            key={k}
            className={`gfx-mtile is-${k}`}
            aria-hidden="true"
            initial={reduce ? false : { clipPath: 'inset(100% 0% 0% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1], delay: 0.2 + k * 0.12 }}
          >
            <AnimatePresence initial={false}>
              <motion.img
                key={src}
                {...rsp(src, '(max-width: 899px) 50vw, 25vw')}
                alt=""
                className="gfx-mimg"
                draggable="false"
                initial={{ clipPath: k % 2 ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 100%)', zIndex: 2 }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)', zIndex: 2 }}
                exit={{ zIndex: 1, opacity: 0.99, transition: { duration: 1.05 } }}
                transition={{ duration: 1, ease: [0.76, 0, 0.24, 1] }}
              />
            </AnimatePresence>
            <span className="gfx-mshade" />
          </motion.div>
        )
      })}
      <span className="gfx-mcorner is-tl" aria-hidden="true" />
      <span className="gfx-mcorner is-br" aria-hidden="true" />
      {/* caption of the large photograph */}
      <div className="gfx-mcap" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          {cap && (
            <motion.p key={big} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EASE }}>
              <span className="gfx-tag">{cap.tag}</span>
              <span className="gfx-mcap-title">{cap.title}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

export function GalleryHero({ title, intro, wall, items, photos, categories }) {
  const reduce = useReducedMotion()
  const flat = wall.flat()
  const captions = Object.fromEntries(items.filter((x) => flat.includes(x.src)).map((x) => [x.src, { tag: x.tag, title: x.title }]))
  return (
    <header className="gfx-hero">
      <div className="gfx-hero-bg" aria-hidden="true" />
      <div className="frame gfx-hero-grid">
      <div className="gfx-hero-inner">
        {/* breadcrumb and the small line above the heading removed, as on every
            page (asked for, 2026-11-27) */}
        <SplitHeading as="h1" text={title} className="gfx-title" inView={false} delay={0.15} accentLast={1} />
        <motion.p className="gfx-intro" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.45 }}>
          {intro}
        </motion.p>
        <motion.div className="gfx-hero-foot" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}>
          <dl className="gfx-stats">
            <div>
              <dd>
                <Counter to={photos} duration={1.6} />
              </dd>
              <dt>PHOTOGRAPHS</dt>
            </div>
            <div>
              <dd>
                <Counter to={categories} duration={1.2} />
              </dd>
              <dt>CATEGORIES</dt>
            </div>
            <div>
              <dd>
                <Counter to={1} duration={0.8} />
              </dd>
              <dt>SITE VIDEO</dt>
            </div>
          </dl>
          <div className="gfx-hero-actions">
            <button type="button" className="chamfer chamfer-primary" onClick={() => scrollToId('portfolio')}>
              BROWSE PORTFOLIO <ArrowDown size={17} aria-hidden="true" />
            </button>
            <button type="button" className="chamfer chamfer-ghost" onClick={() => scrollToId('site-video')}>
              <Play size={15} aria-hidden="true" /> WATCH VIDEO
            </button>
          </div>
        </motion.div>
      </div>
      <HeroMosaic photos={flat} captions={captions} reduce={reduce} />
      </div>
    </header>
  )
}

/* -------------------------------------------------------- featured works */
/* A 3D photo cube beside the text that turns sideways, nonstop (the right face
   comes round to the front), seen a little from above so the top shows. Six
   photographs take turns at the front: whenever a side face has gone round to the
   back, out of sight, it takes the next photograph, so all six come round in order
   on the four sides. The top and bottom carry two more site photographs.
   The text on the left follows the photograph in front; six bars show which one it
   is and turn the cube to a chosen one. It can be dragged round with the mouse; a
   click opens the photograph in front. */
const SPIN = 30 // degrees per second (a face every 3 s)
const TILT = -12 // looking slightly down onto the top
const mod = (v, n) => ((v % n) + n) % n
export function GalleryFeatured({ title, text, items, extra = [], onOpen }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { margin: '0px 0px -10% 0px' })
  // the six that take turns at the front, and the two for the top and bottom
  const cycle = [...items.slice(0, 4), ...extra.slice(0, 2)].slice(0, 6)
  const caps = extra.slice(2, 4)
  const n = cycle.length
  const ry = useMotionValue(0) // sideways turn (deg); turning left = negative
  const rx = useMotionValue(TILT) // up/down tilt (deg), changed only by dragging
  const transform = useTransform([rx, ry], ([x, y]) => `rotateX(${x}deg) rotateY(${y}deg)`)
  const [q, setQ] = useState(0) // quarter-turns made, rounded: which slot is in front
  const qRef = useRef(0)
  const busy = useRef(false)
  const drag = useRef(null)
  const a = mod(q, n) // the photograph in front
  const f = cycle[a]

  const quarter = (y) => Math.round(-y / 90)
  const follow = (y) => {
    const k = quarter(y)
    if (k !== qRef.current) {
      qRef.current = k
      setQ(k)
    }
  }

  // the nonstop turn (only while the section is on screen)
  useAnimationFrame((_, delta) => {
    if (busy.current || reduce || !inView || n < 2) return
    const y = ry.get() - (SPIN * Math.min(delta, 64)) / 1000
    ry.set(y)
    follow(y)
  })

  // which photograph each of the four side slots shows: the slot's nearest turn to
  // the current one (the slot two away, at the back, is the one that changes)
  const slotPhoto = (s) => {
    let d = mod(s - q, 4)
    if (d === 3) d = -1
    return cycle[mod(q + d, n)]
  }

  // turn (forward) to photograph k, then carry on turning from there
  const goTo = (k) => {
    const steps = mod(k - a, n)
    const target = -90 * (quarter(ry.get()) + steps)
    busy.current = true
    animate(ry, target, { duration: reduce ? 0 : Math.min(0.5 + steps * 0.25, 1.4), ease: [0.65, 0, 0.35, 1], onUpdate: follow, onComplete: () => (busy.current = false) })
  }

  // drag to turn; a press without moving opens the photograph in front
  const onDown = (e) => {
    drag.current = { x: e.clientX, y: e.clientY, rx: rx.get(), ry: ry.get(), moved: false }
    busy.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true
    const y = d.ry + dx * 0.5
    ry.set(y)
    rx.set(Math.max(-40, Math.min(25, d.rx - dy * 0.3)))
    follow(y)
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    busy.current = false
    animate(rx, TILT, { duration: reduce ? 0 : 0.6, ease: EASE }) // settle back to the usual view
    if (d && !d.moved) onOpen(cycle[mod(quarter(ry.get()), n)])
  }

  return (
    <section className="gfx-feat" ref={ref} aria-labelledby="gfx-feat-h">
      <div className="frame gfx-feat-grid">
        <div className="gfx-feat-copy">
          <Label>FEATURED WORKS</Label>
          <div id="gfx-feat-h">
            <SplitHeading text={title} className="gfx-h2" accentLast={1} />
          </div>
          <Reveal as="p" className="gfx-head-text">
            {text}
          </Reveal>

          <div className="gfx-feat-detail" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={a} initial={reduce ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.35, ease: EASE }}>
                <span className="gfx-tag">{f.tag}</span>
                <h3 className="gfx-feat-title">{f.title}</h3>
                {f.text && <p className="gfx-feat-text">{f.text}</p>}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="gfx-feat-ctrl">
            <button type="button" className="chamfer chamfer-primary gfx-feat-open" onClick={() => onOpen(f)}>
              <Expand size={15} aria-hidden="true" /> VIEW PHOTO
            </button>
          </div>
          <ol className="gfx-feat-steps">
            {cycle.map((it, k) => (
              <li key={it.src}>
                <button type="button" className={k === a ? 'is-on' : ''} onClick={() => goTo(k)} aria-label={`Show ${it.title}`} aria-current={k === a ? 'true' : undefined} />
              </li>
            ))}
          </ol>
        </div>

        {/* the cube: drag to turn it, press to open the photo in front */}
        <div className="gfx-cube-stage" aria-hidden="true">
          <motion.div className="gfx-cube" style={{ transform }} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
            {[0, 1, 2, 3].map((s) => {
              const it = slotPhoto(s)
              return (
                <div key={s} className="gfx-face" style={{ transform: `rotateY(${90 * s}deg) translateZ(calc(var(--s) / 2))` }}>
                  <Img src={it.src} alt="" draggable="false" />
                </div>
              )
            })}
            {caps.map((it, i) => (
              <div key={it.src} className="gfx-face" style={{ transform: `rotateX(${i ? -90 : 90}deg) translateZ(calc(var(--s) / 2))` }}>
                <Img src={it.src} alt="" loading="lazy" draggable="false" />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------- portfolio */
/* Drifting photo columns, made like the reference the client chose: rounded photo
   cards of different heights in four columns (three on tablets, two on phones); the
   1st and 3rd columns drift up, the 2nd and 4th drift down, each at its own slow
   speed, looping without end, with the top and bottom edges fading out. Pointing at a
   column holds it still; a card then shows an orange border and its caption; a click
   opens the photograph. The category pills choose which photographs drift; every
   category uses the same full-width columns and drifts. */
const HEIGHTS = ['is-h1', 'is-h2', 'is-h3', 'is-h4', 'is-h5']
const SECONDS_PER_CARD = 6.5 // drift speed: about one card every 6.5 s
const SPEED = [1, 1.08, 1.15, 1.23] // like the reference's 26 / 28 / 30 / 32 s columns
const PER_COL = 4 // fewest photographs in a drifting column

function useColumnCount() {
  const get = () => (typeof window === 'undefined' ? 4 : window.innerWidth < 700 ? 2 : window.innerWidth < 1100 ? 3 : 4)
  const [n, setN] = useState(get)
  useEffect(() => {
    const on = () => setN(get())
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [])
  return n
}

export function GalleryPortfolio({ title, text, filters, items, onOpen }) {
  const reduce = useReducedMotion()
  const [filter, setFilter] = useState('all')
  const maxCols = useColumnCount()
  const shown = filter === 'all' ? items : items.filter((x) => x.cats.includes(filter))
  // every category fills the same full-width columns and drifts; each photograph
  // stays in one column, and a short column repeats its own photographs (at least
  // four cards a loop) so it keeps drifting
  const ncols = Math.max(1, Math.min(maxCols, shown.length))
  const cols = Array.from({ length: ncols }, (_, c) => shown.filter((_, k) => k % ncols === c))
  const still = reduce

  return (
    <section id="portfolio" className="gfx-port" aria-labelledby="gfx-port-h">
      <div className="frame">
        <div className="gfx-port-head">
          <Label>PHOTO GALLERY</Label>
          <div id="gfx-port-h">
            <SplitHeading text={title} className="gfx-h2 is-light" accentLast={1} />
          </div>
          <Reveal as="p" className="gfx-head-text is-light">
            {text}
          </Reveal>
          <div className="gfx-filters" role="tablist" aria-label="Gallery categories">
            {filters.map((f) => (
              <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} className={`gfx-filter ${filter === f.id ? 'is-on' : ''}`} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div key={`${filter}-${ncols}`} className={`gfx-stream${still ? ' is-still' : ''}`} style={{ '--cols': ncols, '--max': ncols }}>
          {cols.map((col, c) => {
            // a short column repeats its photographs up to at least four cards; drifting,
            // the whole thing twice over for a seamless loop; standing still, once
            let base = col
            while (!still && base.length && base.length < PER_COL) base = base.concat(col)
            const loop = still ? col : base.concat(base)
            return (
              <ul key={c} className={`gfx-col ${c % 2 ? 'is-down' : 'is-up'}`} style={{ animationDuration: `${(base.length * SECONDS_PER_CARD * SPEED[c % SPEED.length]).toFixed(1)}s` }}>
                {loop.map((it, k) => {
                  const i = items.indexOf(it)
                  const copy = k >= col.length // the repeats are for the loop only
                  return (
                    <li key={k}>
                      <button
                        type="button"
                        className={`gfx-card2 ${HEIGHTS[(i + c) % HEIGHTS.length]}`}
                        onClick={() => onOpen(i)}
                        tabIndex={copy ? -1 : 0}
                        aria-hidden={copy || undefined}
                        aria-label={copy ? undefined : `${it.title}: open photo`}
                      >
                        <Img src={it.src} alt={copy ? '' : it.title} loading="lazy" draggable="false" />
                        <span className="gfx-card2-cap">
                          <span className="gfx-tag">{it.tag}</span>
                          <span className="gfx-tile-title">{it.title}</span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )
          })}
        </div>
      </div>
    </section>
  )
}

/* ----------------------------------------------------------------- video */
export function GalleryVideo({ video, poster }) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [dur, setDur] = useState(0) // the video's length, shown on its cover
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`
  return (
    <section id="site-video" className="gfx-video" aria-labelledby="gfx-video-h">
      <div className="frame">
        {/* kept simple: a centred heading, then the video in one rounded frame */}
        <div className="gfx-port-head">
          <Label>{video.label}</Label>
          <div id="gfx-video-h">
            <SplitHeading text={video.title} className="gfx-h2" accentLast={2} />
          </div>
        </div>

        <Reveal className="gfx-screen">
          <div className="gfx-screen-in">
            <video
              ref={ref}
              src={video.src}
              poster={poster}
              controls={playing}
              playsInline
              preload="metadata"
              onLoadedMetadata={(e) => Number.isFinite(e.currentTarget.duration) && setDur(e.currentTarget.duration)}
              onPlay={() => setPlaying(true)}
              onEnded={() => setPlaying(false)}
            />
            {!playing && (
              <button
                type="button"
                className="gfx-play"
                onClick={() => {
                  setPlaying(true)
                  ref.current?.play()
                }}
                aria-label="Play video"
              >
                <Play size={28} fill="currentColor" />
              </button>
            )}
            {!playing && dur > 0 && <span className="gfx-dur">{mmss(dur)}</span>}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
