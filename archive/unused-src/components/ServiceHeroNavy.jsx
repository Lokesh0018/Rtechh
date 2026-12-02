import { motion, useReducedMotion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { EASE } from './Reveal.jsx'
import './serviceHeroNavy.css'

/* split the heading so the part to highlight is the bracketed ending, e.g.
   "… & Supply (Vizag)" → "(Vizag)"; with no brackets, the last word */
function splitTitle(title) {
  const m = /^(.*?)\s*(\([^)]*\))\s*$/.exec(title)
  if (m) return [m[1], m[2]]
  const words = title.split(' ')
  return [words.slice(0, -1).join(' '), words[words.length - 1]]
}

/* Service hero, split screen on dark navy: breadcrumb, small label, large white
   heading (its ending in brand blue) and the short description on the left; one
   large equipment photograph with softly rounded corners on the right. No
   statistics, cards or shapes; the text fades in and the photo is revealed once. */
export default function ServiceHeroNavy({ eyebrow, title, intro, image, imageAlt, crumbs = [], focus = '50% 50%' }) {
  const reduce = useReducedMotion()
  const fade = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: EASE, delay },
  })
  const [head, blue] = splitTitle(title)

  return (
    <header className="snh">
      <div className="frame snh-grid">
        <div className="snh-copy">
          <motion.nav className="snh-crumbs" aria-label="Breadcrumb" {...fade(0.05)}>
            <Link to="/">HOME</Link>
            {crumbs.map((c) => (
              <Fragment key={c.label}>
                <ChevronRight size={12} aria-hidden="true" />
                {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
              </Fragment>
            ))}
          </motion.nav>
          {eyebrow && (
            <motion.p className="snh-eyebrow" {...fade(0.12)}>
              {eyebrow}
            </motion.p>
          )}
          <motion.h1 className="snh-title" {...fade(0.2)}>
            {head} <span>{blue}</span>
          </motion.h1>
          <motion.p className="snh-intro" {...fade(0.32)}>
            {intro}
          </motion.p>
        </div>

        <motion.figure
          className="snh-photo"
          initial={reduce ? false : { opacity: 0, clipPath: 'inset(0% 0% 0% 18% round 20px)' }}
          animate={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 20px)' }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.15 }}
        >
          <img src={image} alt={imageAlt} style={{ objectPosition: focus }} />
        </motion.figure>
      </div>
    </header>
  )
}
