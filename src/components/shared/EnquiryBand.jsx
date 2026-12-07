import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../ui/BrandLogo.jsx'
import { createPourScene, PICTURE, placePicture } from './pourScene.js'
import { EASE } from '../ui/Reveal.jsx'
import SplitHeading from '../ui/SplitHeading.jsx'
import './EnquiryBand.css'

/* Closing call-to-action used across the pages, built to the R TECHH reference
   design: one rounded dark-blue banner.
   - Background: the reference picture itself (/images/cta/cta-plate.jpg — the blue kiln
     on the left, the ladle pouring on the right, the molten river along the bottom),
     with its words, buttons and logo painted out so they can be real page elements.
   - Its molten metal moves (pourScene.js): the stream runs down out of the ladle, the
     river flows, the splash boils, heat haze rises and small sparks fly. It runs only
     while the banner is on screen, is a still picture for reduced motion, and the
     plain picture stays where WebGL is not available.
   - Left, over the kiln: the original R TECHH PROWESS logo, unchanged (moved from
     beside the ladle on request), with a soft dark glow behind it.
   - Middle: the question between two thin lines, the heading, one line of text and
     two buttons, all centred, clear of the logo and the pour.
   Narrower screens (tablets, phones): the same design, only smaller.
   Pages can pass their own heading, text and second button; most use the defaults.
   (Brought back on request. The charcoal steel-photo version used in between is in
   backups/enquiryband_steel_2026-11-17.) */
const titleCase = (s) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase())
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

// where things sit in the reference picture (its own pixels, 1657 × 357)
const REF = {
  centre: 826, // the words are centred here
  logoX: 60, // the logo's left edge, top and width: on the left, over the kiln (moved there on request)
  logoY: 50,
  logoW: 212,
  pourX: 1470, // the words keep left of the ladle and its stream
}
const PLATE = '/images/cta/cta-plate.webp'

export default function EnquiryBand({
  eyebrow = 'HAVE AN INDUSTRIAL PROJECT?',
  title = "LET'S BUILD TOGETHER.",
  text = 'From concept to commissioning, partner with R TECHH.',
  primary = { label: 'Discuss Project', to: '/contact' },
  secondary,
}) {
  const reduce = useReducedMotion()
  const boxRef = useRef(null)
  const glRef = useRef(null)
  const sparkRef = useRef(null)
  const sceneRef = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })

  // the banner's size decides everything else
  useLayoutEffect(() => {
    const box = boxRef.current
    if (!box) return
    const read = () => setSize((s) => (s.w === box.clientWidth && s.h === box.clientHeight ? s : { w: box.clientWidth, h: box.clientHeight }))
    read()
    const ro = new ResizeObserver(read)
    ro.observe(box)
    return () => ro.disconnect()
  }, [])

  const wide = size.w === 0 || size.w >= 900
  const long = title.length > 28 // long headings (service pages) are set a little smaller
  // the words' size follows the banner's width, as in the reference
  const k = clamp(size.w / PICTURE.width, 0.68, 1)
  // phones and tablets: the same design as the laptop banner, only smaller — logo on
  // the left, words in the middle, the ladle on the right, buttons side by side
  // (asked for, 2026-11-27; before, phones stacked the words with the buttons one
  // under the other and no logo). --m scales its sizes from a 358 px wide phone.
  const m = clamp(size.w / 358, 0.86, 2.3)
  const pic = size.w ? placePicture(size.w, size.h) : null
  let logo = null
  let copy = null
  if (!wide && pic) {
    const lw = clamp(size.w * 0.18, 54, 150)
    const left = size.w * 0.025
    logo = { left, width: lw } // centred top to bottom by the stylesheet
    // the words between the logo and the ladle's stream (the picture is fitted to the
    // banner's right edge, so the ladle always stays in view)
    const lo = left + lw + 6
    const hi = pic.ox + REF.pourX * pic.s - 4
    copy = { left: lo, width: Math.max(170, hi - lo) }
  }
  if (wide && pic) {
    // the logo on the left (always inside the banner, even when the picture is cut
    // on the left to keep the ladle in view)
    const lw = REF.logoW * pic.s
    logo = { left: Math.max(size.w * 0.025, pic.ox + REF.logoX * pic.s), top: pic.oy + REF.logoY * pic.s, width: lw }
    // the words: centred where the reference has them, between the logo and the pour
    const lo = logo.left + lw + 28
    const hi = pic.ox + REF.pourX * pic.s - 20
    const width = Math.min((long ? 860 : 760) * k, hi - lo)
    const left = clamp(pic.ox + REF.centre * pic.s - width / 2, lo, hi - width)
    copy = { left, width }
  }

  // start the moving picture when the banner comes near; run it only while on screen
  useEffect(() => {
    const box = boxRef.current
    if (!box || !glRef.current) return
    let scene = null
    let onScreen = false
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !scene) {
          const phone = window.innerWidth < 760
          scene = createPourScene(glRef.current, sparkRef.current, {
            plate: PLATE, // the same picture as the background (already loaded)
            flow: '/images/cta/cta-flow.png',
            fx: '/images/cta/cta-fx.png',
            maxDpr: phone ? 1.25 : 1.5,
            sparks: !reduce,
          })
          if (!scene) return
          sceneRef.current = scene
          const r = box.getBoundingClientRect()
          scene.setLayout(placePicture(r.width, r.height))
        }
        onScreen = e.isIntersecting
        if (!scene) return
        if (onScreen && !reduce && !document.hidden) scene.start()
        else scene.stop()
      },
      { rootMargin: '200px 0px' },
    )
    io.observe(box)
    const onVis = () => {
      if (!scene) return
      if (document.hidden || !onScreen || reduce) scene.stop()
      else scene.start()
    }
    document.addEventListener('visibilitychange', onVis)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      scene?.destroy()
      sceneRef.current = null
    }
  }, [reduce])

  // hand the new size to the moving picture
  useEffect(() => {
    if (sceneRef.current && size.w) sceneRef.current.setLayout(placePicture(size.w, size.h))
  }, [size])

  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '0px 0px -10% 0px' },
    transition: { duration: 0.8, ease: EASE, delay },
  })

  // the still picture (shown until the moving one is ready, and instead of it where it can't run)
  const still = pic
    ? { backgroundImage: `url(${PLATE})`, backgroundSize: `${PICTURE.width * pic.s}px ${PICTURE.height * pic.s}px`, backgroundPosition: `${pic.ox}px ${pic.oy}px` }
    : undefined

  return (
    <section className="ebx" aria-label={title}>
      <div className="frame">
        <div ref={boxRef} className={`ebx-box ${wide ? 'is-wide' : 'is-mini'}${long ? ' is-long' : ''}`} style={{ '--k': k, '--m': m, ...still }}>
          <canvas ref={glRef} className="ebx-pour" aria-hidden="true" />
          <canvas ref={sparkRef} className="ebx-sparks" aria-hidden="true" />
          <span className="ebx-shade" aria-hidden="true" />

          {/* the logo on the left, over the kiln (on every screen size) */}
          {logo && (
            <div className="ebx-logo" aria-hidden="true" style={{ left: logo.left, top: logo.top, width: logo.width }}>
              <BrandLogo width={Math.round(logo.width)} />
            </div>
          )}

          <div className="ebx-copy" style={copy ? { marginLeft: copy.left, width: copy.width } : undefined}>
            <motion.p className="ebx-eyebrow" {...rise(0)}>
              <span>{eyebrow}</span>
            </motion.p>
            <SplitHeading text={title} className="ebx-title" delay={0.1} />
            {text && (
              <motion.p className="ebx-text" {...rise(0.35)}>
                {text}
              </motion.p>
            )}
            <motion.div className="ebx-acts" {...rise(0.5)}>
              <Link to={primary.to} className="ebx-btn is-primary">
                <span>{titleCase(primary.label)}</span>
                <ArrowUpRight size={20} strokeWidth={2.6} aria-hidden="true" />
              </Link>
              {secondary && (
                <Link to={secondary.to} className="ebx-btn">
                  <span>{titleCase(secondary.label)}</span>
                  <ArrowUpRight size={20} strokeWidth={2.6} aria-hidden="true" />
                </Link>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
