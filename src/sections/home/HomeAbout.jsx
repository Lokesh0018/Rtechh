import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EASE } from '../../components/ui/Reveal.jsx'
import { ABOUT } from '../../data/home.js'
import './HomeAbout.css'
import { rsp } from '../../components/ui/Img.jsx'

/* About (home): a big photo in a plain rounded frame on the left, and beside it
   the "Who We Are" heading, an orange label, rounded chips naming the
   services, the story and a rounded button. The photo steps through R TECHH's own
   site photographs every 2 s.
   Earlier versions: backups/home-about_2026-11-13 (amber ring) and
   backups/home-about-circles_2026-11-13 (blue circles). */

const STEP = 2 // seconds per photograph
const MORE = [
  { src: '/images/industry/saf-structural-erection-hd.webp', alt: 'Structural steel erection' },
  { src: '/images/industry/furnace-building-crane-hd.jpg', alt: 'Furnace building and overhead crane bay' },
  { src: '/images/ferro-alloy/saf-transformer-substation-hd.webp', alt: 'Furnace transformer substation' },
  // (the dusty raw material conveyor photo, /images/sintering/sinter-conveyor-gallery.webp,
  // was taken out of this section: asked for, 2026-12-01)
  { src: '/images/industry/fecr-smelting-plant-hd.webp', alt: 'Ferro chrome smelting plant under construction' },
  // (the submerged arc welding photo, /images/workshop/saw-welding.jpg, was taken
  // out of this section: asked for, 2026-11-28)
]

// "WHO WE ARE" → "Who We Are"
const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

const up = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.7, ease: EASE, delay },
})

export default function HomeAbout() {
  const reduce = useReducedMotion()
  const frameRef = useRef(null)
  const inView = useInView(frameRef, { margin: '0px 0px -10% 0px' })
  const [furnace, team, , sinter] = ABOUT.slides
  // second: R TECHH's own design office (photo from the client)
  const office = { src: '/images/office/office-team-at-work-hd.jpg', alt: 'R TECHH engineers at work in the design office', focus: '55% 50%' }
  // (the workshop plate photo — "Hood fabrication", /images/site/plate-rolling.jpg — was taken
  // out of this section: asked for, 2026-11-28)
  const photos = [{ ...team, focus: '45% 60%' }, office, furnace, sinter, ...MORE]
  const [i, setI] = useState(0)

  // load every photo once the frame is near, so each change is instant
  useEffect(() => {
    if (!inView) return
    photos.forEach((ph) => {
      const im = new Image()
      const r = rsp(ph.src, '(max-width: 899px) 100vw, 45vw')
      if (r.srcSet) {
        im.sizes = r.sizes
        im.srcset = r.srcSet
      }
      im.src = r.src
    })
  }, [inView]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (reduce || !inView) return
    const t = setTimeout(() => setI((v) => (v + 1) % photos.length), STEP * 1000)
    return () => clearTimeout(t)
  }, [i, reduce, inView, photos.length])

  const p = photos[i]

  return (
    <section className="abx" id="about" aria-labelledby="about-h">
      <div className="frame abx-grid">
        {/* the framed photo with the title on it */}
        <motion.figure ref={frameRef} className="abx-frame" {...up(reduce)}>
          <AnimatePresence initial={false}>
            <motion.img
              key={p.src}
              className="abx-photo"
              {...rsp(p.src, '(max-width: 899px) 100vw, 45vw')}
              alt={p.alt}
              loading="lazy"
              style={{ objectPosition: p.focus || '50% 50%' }}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              // the old photo stays solid underneath while the new one fades in over
              // it, then goes (fading both at once washed the picture out to grey)
              exit={{ opacity: 0, transition: { delay: 0.8, duration: 0 } }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
            />
          </AnimatePresence>
        </motion.figure>

        {/* beside the photo: orange label, rounded chips, the story and a button */}
        <div className="abx-copy">
          <motion.h2 id="about-h" className="abx-heading" {...up(reduce)}>
            {titleCase(ABOUT.label)}
          </motion.h2>
          <motion.p className="abx-kicker" {...up(reduce, 0.05)}>
            {ABOUT.title.replace(/\.$/, '')}
          </motion.p>
          <ul className="abx-chips" aria-label="What we do">
            {ABOUT.chips.map((c, k) => (
              <motion.li key={c} {...up(reduce, 0.1 + k * 0.05)}>
                {c}
              </motion.li>
            ))}
          </ul>
          <motion.p className="abx-text" {...up(reduce, 0.2)}>
            {ABOUT.paragraphs[0]}
          </motion.p>
          <motion.div {...up(reduce, 0.26)}>
            <Link to={ABOUT.link.to} className="abx-btn">
              More about us
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
