import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowRight, ChevronDown, Expand, Images, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js'
import SparksBackdrop from '../../components/shared/SparksBackdrop.jsx'
import Lightbox from '../../components/ui/Lightbox.jsx'
import { getLenis } from '../../hooks/useLenis.js'
import { EASE } from '../../components/ui/Reveal.jsx'
import './GalleryShowcase.css'
import Img, { fullSrc } from '../../components/ui/Img.jsx'

/* Gallery page (2026-12-04, redesigned completely). The header (asked for: dark
   blue): navy with a faint blueprint grid — pill label, the title with its last word
   in orange, the intro, a button down to the photos and two frosted figures
   counted from the data (the video and its button were removed: asked for); the
   header is one screen tall; on the right a collage of four photos (the
   featured ones and a furnace), slightly turned, each opening in the viewer. Then a filter bar that stays under the
   navbar (each category with its count), and the photos as a mixed grid of wide,
   tall and standard tiles that glide into place when the filter changes. Each tile
   shows its tag; pointing at it eases the photo in and brings up its title and line.
   A tile opens the photo viewer (the model-viewer layout, the photos of the chosen
   filter in its list). Every word comes from GALLERY_PAGE.
   2026-12-04, more (asked for): the figures became category quick-links (a mini
   photo, the name and the count — a click filters the grid and scrolls to it); the
   collage is "living" (every few seconds one tile fades to another gallery photo;
   it pauses while pointed at and off screen); on desktop its tiles drift with the
   mouse at different depths; and a slow ribbon of small photos runs along the foot
   of the header (it pauses while pointed at). The header's background: deep navy
   with a molten glow along the foot and furnace sparks rising (FurnaceSparks.jsx).
   The photos part, more (asked for): a visible heading (label, "Our Work in
   Pictures", the line) and a live line of how many are shown; tiles always show
   their tag and title (the line slides up when pointed at) and come in one after
   another; the first 12, then "Show more photos" with a progress bar. */

const TICK_MS = 3800 // the living collage: one tile changes this often
const DEPTH = [14, 26, 20, 32] // the tiles' drift with the mouse (px), one per tile

const titleCase = (t) =>
  t
    .toLowerCase()
    .replace(/(^|\s)\w/g, (c) => c.toUpperCase())
    .replace(/\bEpc\b/, 'EPC')
    .replace(/\bSaf\b/, 'SAF')
// "FURNACES" → "Furnaces"; "SITE PHOTOS" → "Site photos"; "EPC" stays
const sentence = (t) => (t === 'EPC' ? t : t.charAt(0) + t.slice(1).toLowerCase())

// the tile shapes, repeating: a wide one, a tall one, then standard ones
// the tile shapes, a curated rhythm repeating every 10: a big one, standard ones,
// a tall one, a wide one
const SHAPES = ['is-big', '', '', 'is-tall', '', 'is-wide', '', '', 'is-tall', '']
const STEP = 12 // photos shown at first, and added by "Show more"

export default function GalleryShowcase({ page }) {
  const reduce = useReducedMotion()
  const [filter, setFilter] = useState('all')
  const [box, setBox] = useState(null)

  const items = page.items
  const filters = useMemo(
    () =>
      page.filters
        .map((f) => ({ ...f, n: f.id === 'all' ? items.length : items.filter((i) => i.cats?.includes(f.id)).length }))
        .filter((f) => f.n > 0),
    [page.filters, items],
  )
  const shown = filter === 'all' ? items : items.filter((i) => i.cats?.includes(filter))
  const [limit, setLimit] = useState(STEP)
  const visible = shown.slice(0, limit)
  const activeLabel = filters.find((f) => f.id === filter)?.label
  const cats = filters.length - 1

  const words = page.title.split(' ')
  const last = words.pop()

  const scrollToId = (id, offset = -70) => (e) => {
    const el = document.getElementById(id)
    if (!el) return
    e.preventDefault()
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(el, { offset })
    else el.scrollIntoView({ behavior: 'smooth' })
  }
  const openFromAll = (it) => {
    setFilter('all')
    setBox(items.indexOf(it))
  }
  const gt = page.gridTitle.split(' ')
  const gtLast = gt.pop()

  // ---- the living collage: starts on the featured photos and a furnace photo; every
  // few seconds the next tile (in turn) fades to a photo not already shown
  const first = useMemo(() => [...items.filter((i) => i.cats?.includes('featured')), ...items.filter((i) => i.cats?.includes('furnace'))].slice(0, 4), [items])
  const [tiles, setTiles] = useState(first)
  const tilesRef = useRef(first)
  tilesRef.current = tiles
  const collageRef = useRef(null)
  const headerRef = useRef(null)
  const inView = useInView(headerRef, { amount: 0.3 })
  const [paused, setPaused] = useState(false)
  const turn = useRef(0)
  const pool = useRef(0)
  useEffect(() => {
    if (reduce || !inView || paused) return
    const t = setInterval(() => {
      if (document.hidden) return
      const cur = tilesRef.current
      const shownNow = new Set(cur.map((c) => c.src))
      let next = null
      for (let k = 0; k < items.length && !next; k++) {
        const cand = items[(pool.current + k) % items.length]
        if (!shownNow.has(cand.src)) {
          next = cand
          pool.current = (pool.current + k + 1) % items.length
        }
      }
      if (!next) return
      const at = turn.current % cur.length
      turn.current += 1
      setTiles(cur.map((c, k) => (k === at ? next : c)))
    }, TICK_MS)
    return () => clearInterval(t)
  }, [reduce, inView, paused, items])

  // ---- parallax: the tiles drift with the mouse (desktop, fine pointers only)
  const onMove = (e) => {
    if (reduce || !window.matchMedia('(hover: hover) and (min-width: 900px)').matches) return
    const r = headerRef.current.getBoundingClientRect()
    const mx = (e.clientX - r.left) / r.width - 0.5
    const my = (e.clientY - r.top) / r.height - 0.5
    collageRef.current?.style.setProperty('--mx', mx.toFixed(3))
    collageRef.current?.style.setProperty('--my', my.toFixed(3))
  }
  const onLeave = () => {
    collageRef.current?.style.setProperty('--mx', '0')
    collageRef.current?.style.setProperty('--my', '0')
  }

  // ---- category quick-links: each category with its first photo; a click filters
  // the grid and scrolls down to it
  const quick = filters.filter((f) => f.id !== 'all').map((f) => ({ ...f, photo: items.find((i) => i.cats?.includes(f.id)) }))
  const goCategory = (id) => (e) => {
    setFilter(id)
    setBox(null)
    setLimit(STEP)
    scrollToId('gallery-photos', -76)(e)
  }

  // ---- the ribbon: every photo once, then again so the loop joins up
  const ribbonRef = useRef(null)
  usePauseOffscreen(ribbonRef)
  usePauseOffscreen(headerRef) // the header's CSS animations stop while it is off screen
  const pick = (id) => {
    setFilter(id)
    setBox(null)
    setLimit(STEP)
  }

  const rise = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, ease: EASE, delay },
  })

  return (
    <>
      {/* ---------------------------------------------------------- header */}
      <header ref={headerRef} className="gsh" onMouseMove={onMove} onMouseLeave={onLeave}>
        {/* the background (asked for: furnace sparks): deep navy, a molten glow
            along the foot, faint warm smoke rising, embers in three depths with
            tap bursts (and a swirl round the pointer), and a soft edge vignette */}
        <SparksBackdrop watch={headerRef} />
        <div className="gsh-grid-bg" aria-hidden="true" />
        <div className="frame gsh-in">
          <div className="gsh-copy">
            <motion.p className="gsh-label" {...rise(0.05)}>
              <span aria-hidden="true" />
              {titleCase(page.eyebrow)}
            </motion.p>
            <motion.h1 className="gsh-title" {...rise(0.12)}>
              {words.join(' ')} <span>{last}</span>
            </motion.h1>
            <motion.p className="gsh-intro" {...rise(0.2)}>
              {page.intro}
            </motion.p>
            <motion.div className="gsh-actions" {...rise(0.26)}>
              <a href="#gallery-photos" className="gsh-btn is-primary" onClick={scrollToId('gallery-photos', -76)}>
                Browse photos
                <ArrowDown size={18} aria-hidden="true" />
              </a>
              <p className="gsh-count">
                <b>{items.length}</b> photos · <b>{cats}</b> categories
              </p>
            </motion.div>

            {/* category quick-links */}
            <motion.ul className="gsh-cats" aria-label="Jump to a category" {...rise(0.32)}>
              {quick.map((c) => (
                <li key={c.id}>
                  <a href="#gallery-photos" className="gsh-cat" onClick={goCategory(c.id)}>
                    <span className="gsh-cat-ph" aria-hidden="true">
                      {c.photo && <Img src={c.photo.src} alt="" loading="lazy" sizes="64px" />}
                    </span>
                    <span className="gsh-cat-name">{sentence(c.label)}</span>
                    <span className="gsh-cat-n">{c.n}</span>
                    <ArrowRight className="gsh-cat-go" size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </motion.ul>
          </div>

          {/* the living collage */}
          <div
            ref={collageRef}
            className="gsh-collage"
            aria-label="Featured photos"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {tiles.map((it, k) => (
              <motion.div
                key={k}
                className={`gsh-ph-wrap is-${k + 1}`}
                style={{ '--d': `${DEPTH[k]}px` }}
                initial={reduce ? false : { opacity: 0, y: 30, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.8, ease: EASE, delay: 0.2 + k * 0.1 }}
              >
                <button type="button" className="gsh-ph" onClick={() => openFromAll(it)} aria-label={`${it.title}: open photo`}>
                  <AnimatePresence initial={false}>
                    <motion.img
                      key={it.src}
                      src={fullSrc(it.src)} /* full size, full quality (asked for, 2026-12-07) */
                      alt=""
                      fetchPriority={k === 0 ? 'high' : undefined}
                      initial={{ opacity: 0, scale: 1.08 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1.1, ease: EASE }}
                    />
                  </AnimatePresence>
                </button>
              </motion.div>
            ))}
            <motion.span className="gsh-badge" {...rise(0.7)}>
              <Sparkles size={15} aria-hidden="true" />
              {sentence(page.filters.find((f) => f.id === 'featured')?.label || 'FEATURED WORKS')}
            </motion.span>
          </div>
        </div>

        {/* the ribbon of small photos along the foot of the header */}
        <div ref={ribbonRef} className="gsh-ribbon" aria-label="All photos">
          <ul className="gsh-ribbon-track">
            {[...items, ...items].map((it, k) => (
              <li key={k} aria-hidden={k >= items.length || undefined}>
                <button type="button" onClick={() => openFromAll(it)} tabIndex={k >= items.length ? -1 : undefined} aria-label={`${it.title}: open photo`}>
                  <Img src={it.src} alt="" loading="lazy" decoding="async" sizes="120px" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* ----------------------------------------------------- filters + grid */}
      <section id="gallery-photos" className="gsg" aria-labelledby="gsg-h">
        {/* the heading and how many are shown */}
        <div className="frame gsg-head">
          <div>
            <p className="gsg-label">
              <Images size={15} aria-hidden="true" />
              Photo library
            </p>
            <h2 id="gsg-h" className="gsg-h">
              {gt.join(' ')} <span>{gtLast}</span>
            </h2>
            {page.gridText && <p className="gsg-sub">{page.gridText}</p>}
          </div>
          <p className="gsg-result" aria-live="polite">
            Showing <b>{visible.length}</b> of <b>{shown.length}</b>
            {filter !== 'all' && (
              <>
                <span className="gsg-result-tag">{sentence(activeLabel)}</span>
                <button type="button" className="gsg-clear" onClick={() => pick('all')}>
                  <X size={13} aria-hidden="true" />
                  Clear filter
                </button>
              </>
            )}
          </p>
        </div>

        <div className="gsg-bar">
          <div className="frame">
            <div className="gsg-filters" role="group" aria-label="Show photos of">
              {filters.map((f) => (
                <button key={f.id} type="button" className={`gsg-chip${filter === f.id ? ' is-on' : ''}`} aria-pressed={filter === f.id} onClick={() => pick(f.id)}>
                  {sentence(f.label)}
                  <span className="gsg-n">{f.n}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="frame">
          <motion.ul className="gsg-grid" layout={!reduce}>
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((it, i) => (
                <motion.li
                  key={it.src}
                  layout={!reduce}
                  className={`gsg-tile ${SHAPES[i % SHAPES.length]}`}
                  initial={reduce ? false : { opacity: 0, y: 24, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, margin: '0px 0px -6% 0px' }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.94 }}
                  transition={{ duration: 0.55, ease: EASE, delay: (i % 4) * 0.06 }}
                >
                  <button type="button" className="gsg-card" onClick={() => setBox(i)} aria-label={`${it.title}: open photo`}>
                    <img src={fullSrc(it.src)} alt={it.alt || it.title} loading="lazy" decoding="async" /* full size, full quality (asked for) */ />
                    <span className="gsg-shade" aria-hidden="true" />
                    <span className="gsg-expand" aria-hidden="true">
                      <Expand size={16} />
                    </span>
                    <span className="gsg-cap">
                      {it.tag && <span className="gsg-tag">{titleCase(it.tag)}</span>}
                      <span className="gsg-title">{it.title}</span>
                      {it.text && <span className="gsg-text">{it.text}</span>}
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>

          {/* show more, with how far through */}
          {shown.length > visible.length && (
            <div className="gsg-more">
              <div className="gsg-progress" aria-hidden="true">
                <i style={{ width: `${(visible.length / shown.length) * 100}%` }} />
              </div>
              <p className="gsg-more-n">
                {visible.length} of {shown.length} photos shown
              </p>
              <button type="button" className="gsg-more-btn" onClick={() => setLimit((l) => l + STEP)}>
                Show more photos
                <span className="gsg-more-left">{Math.min(STEP, shown.length - visible.length)}</span>
                <ChevronDown size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </section>

      <Lightbox items={shown.map((it) => ({ ...it, tag: it.tag ? titleCase(it.tag) : undefined }))} index={box} onChange={setBox} variant="gallery" label="Photo" />
    </>
  )
}
