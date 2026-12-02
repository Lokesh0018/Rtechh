import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ChevronRight, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getLenis } from '../hooks/useLenis.js'
import BrandLogo from './BrandLogo.jsx'
import Counter from './Counter.jsx'
import { EASE } from './Reveal.jsx'
import './aboutHero.css'

/* About page header: R TECHH's own site photo of its engineers going over a drawing
   fills the whole header. On wider screens the photo is enlarged and placed so the
   engineers stand just right of the words; if that leaves a strip at the far left,
   the photo's own edge continues there as a mirror image (under the dark shade, so
   it joins up without a seam). Phones get the upright photo of the same team.
   Two actions (enquiry and the real site video), key figures along the bottom. */

const PEOPLE = [0.242, 0.656] // where the engineers stand across the wide photo (share of its width)
const RATIO = 720 / 1280 // height / width of the wide photo

// where the wide photo goes: left edge and width in px, or null on phones
function usePhotoBox(heroRef, copyRef) {
  const [box, setBox] = useState(null)
  useLayoutEffect(() => {
    const hero = heroRef.current
    const copy = copyRef.current
    if (!hero || !copy) return
    const read = () => {
      const W = hero.clientWidth
      const H = hero.clientHeight
      if (W < 768) return setBox(null)
      const base = hero.getBoundingClientRect().left
      const parts = copy.querySelectorAll('.ahx-title-in, .ahx-intro, .ahx-btn, .ahx-watch')
      const textRight = Math.max(0, ...[...parts].map((el) => el.getBoundingClientRect().right - base))
      const start = textRight + 36 // the first engineer starts here
      const end = W - Math.max(16, W * 0.02) // the last one ends here
      let width = (end - start) / (PEOPLE[1] - PEOPLE[0])
      width = Math.max(width, H / RATIO, (W - start) / (1 - PEOPLE[0])) // always covers the header
      const left = start - PEOPLE[0] * width
      setBox((b) => (b && Math.abs(b.left - left) < 1 && Math.abs(b.width - width) < 1 ? b : { left, width }))
    }
    read()
    document.fonts?.ready.then(read) // the title's width changes once its font loads
    const ro = new ResizeObserver(read)
    ro.observe(hero)
    ro.observe(copy)
    return () => ro.disconnect()
  }, [heroRef, copyRef])
  return box
}

const rise = (reduce, delay) => ({
  initial: reduce ? false : { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, ease: EASE, delay },
})

/* the key figures count up quickly, and again every time they come back on screen;
   the first count waits for the row to fade in */
const FAST = { duration: 0.9, ease: [0.33, 1, 0.68, 1], repeat: true, margin: '0px', delay: 0.85 }

/* the mark inside "Watch Video": a navy-blue rounded square (like the brand photo)
   with the R TECHH logo */
function PlayBadge() {
  return (
    <>
      <svg viewBox="0 0 512 512" width="100%" height="100%" focusable="false">
        <defs>
          <linearGradient id="ahx-badge-navy" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1f5285" />
            <stop offset="0.55" stopColor="#0f2d50" />
            <stop offset="1" stopColor="#0a1d36" />
          </linearGradient>
        </defs>
        <path
          d="M256 69C419 69 443 93 443 256S419 443 256 443 69 419 69 256 93 69 256 69Z"
          fill="url(#ahx-badge-navy)"
          stroke="#363853"
          strokeWidth="42"
        />
      </svg>
      <BrandLogo width={20} className="ahx-watch-logo" />
    </>
  )
}

export default function AboutHero({ eyebrow, title, intro, image, imagePhone, imageAlt = '', video }) {
  const ref = useRef(null)
  const copyRef = useRef(null)
  const reduce = useReducedMotion()
  const [watching, setWatching] = useState(false)
  const box = usePhotoBox(ref, copyRef)

  // the photo drifts down a little slower than the page as it scrolls away
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])

  return (
    <header ref={ref} className="ahx">
      <motion.div className="ahx-photo" aria-hidden="true" style={reduce ? undefined : { y: photoY }}>
        <motion.div
          className="ahx-photo-in"
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 2.4, ease: EASE }}
        >
          {box ? (
            <>
              {/* the far-left strip: the photo's own edge, mirrored, so it joins up */}
              {box.left > 0 && (
                <img className="ahx-photo-wide is-mirror" src={image} alt="" style={{ left: box.left - box.width, width: box.width }} />
              )}
              <img className="ahx-photo-wide" src={image} alt="" style={{ left: box.left, width: box.width }} />
            </>
          ) : (
            <img className="ahx-photo-phone" src={imagePhone || image} alt="" />
          )}
        </motion.div>
      </motion.div>
      <span className="ahx-shade" aria-hidden="true" />

      <div className="frame ahx-inner">
        <div ref={copyRef} className="ahx-copy">
          <nav className="ahx-crumbs" aria-label="Breadcrumb">
            <Link to="/">HOME</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">ABOUT</span>
          </nav>
          <motion.p className="ahx-eyebrow" {...rise(reduce, 0.1)}>
            <span className="ahx-tick" aria-hidden="true" />
            {eyebrow}
          </motion.p>
          <motion.h1 className="ahx-title" {...rise(reduce, 0.2)}>
            <span className="ahx-title-in">{title}</span>
          </motion.h1>
          <motion.p className="ahx-intro" {...rise(reduce, 0.45)}>
            {intro}
          </motion.p>
          <motion.div className="ahx-actions" {...rise(reduce, 0.6)}>
            <Link to="/contact" className="ahx-btn">
              <span className="ahx-btn-label">Get in Touch</span>
              <span className="ahx-btn-knob" aria-hidden="true">
                <span className="ahx-btn-face">
                  <BrandLogo width={26} className="ahx-btn-logo" />
                </span>
              </span>
            </Link>
            {video && (
              <button type="button" className="ahx-watch" onClick={() => setWatching(true)}>
                Watch Video
                <span className="ahx-watch-icon" aria-hidden="true">
                  <PlayBadge />
                </span>
              </button>
            )}
          </motion.div>
        </div>

        <motion.div className="ahx-foot" {...rise(reduce, 0.8)}>
          <dl className="ahx-stats">
            <div className="ahx-stat">
              <dt>FOUNDED · VISAKHAPATNAM</dt>
              <dd>
                <Counter from={1990} to={2011} {...FAST} />
              </dd>
            </div>
            <div className="ahx-stat">
              <dt>YEARS OF EXPERTISE</dt>
              <dd>
                <Counter to={20} {...FAST} />
                <span className="ahx-plus">+</span>
              </dd>
            </div>
            <div className="ahx-stat">
              <dt>SAF DESIGN RANGE</dt>
              <dd>
                <Counter to={2.6} decimals={1} {...FAST} />
                <span className="ahx-dash">–</span>
                <Counter to={51} {...FAST} />
                <span className="ahx-unit">MVA</span>
              </dd>
            </div>
          </dl>
          <p className="ahx-caption">
            <span className="ahx-live" aria-hidden="true" />
            {imageAlt}
          </p>
        </motion.div>
      </div>

      {video && <VideoDialog open={watching} onClose={() => setWatching(false)} src={video} />}
    </header>
  )
}

/* The site video in a window over the page. Esc, the close button or a click
   outside the video closes it; the page does not scroll while it is open. */
function VideoDialog({ open, onClose, src }) {
  const ref = useRef(null)
  const vid = useRef(null)

  useEffect(() => {
    const d = ref.current
    const v = vid.current
    if (!d || !open) return
    d.showModal()
    getLenis()?.stop()
    v?.play().catch(() => {})
    return () => {
      v?.pause()
      if (d.open) d.close()
      getLenis()?.start()
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className="ahx-dialog"
      aria-label="R TECHH site video"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="ahx-dialog-in">
        <button type="button" className="ahx-close" onClick={onClose} aria-label="Close video">
          <X size={20} aria-hidden="true" />
        </button>
        <video ref={vid} src={src} controls playsInline preload="metadata" />
      </div>
    </dialog>
  )
}
