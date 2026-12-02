import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { EASE } from './Reveal.jsx'
import SplitHeading from './SplitHeading.jsx'

/* Banner for inner pages. `variant` gives each page its own identity:
   ivory (About, Contact) · steel (Services) · graphite (Projects, Gallery) · blueprint (Engineering) */
export default function PageHero({ variant = 'graphite', eyebrow, title, intro, image, imageAlt = '', crumbs = [], accentLast = 1, children }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '16%'])

  return (
    <header ref={ref} className={`ph ph-${variant} ${image ? 'has-image' : ''}`}>
      {image && (
        <motion.div className="ph-media" style={reduce ? undefined : { y }}>
          <motion.img
            src={image}
            alt={imageAlt}
            initial={reduce ? false : { scale: 1.12, clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            transition={{ duration: 1.4, ease: EASE }}
          />
        </motion.div>
      )}
      <div className="ph-shade" aria-hidden="true" />
      <div className="frame ph-inner">
        <nav className="ph-crumbs" aria-label="Breadcrumb">
          <Link to="/">HOME</Link>
          {crumbs.map((c) => (
            <span key={c.label} className="ph-crumb">
              <ChevronRight size={13} aria-hidden="true" />
              {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
        {eyebrow && (
          <motion.p className="ph-eyebrow" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}>
            <span className="label-tick" aria-hidden="true" />
            {eyebrow}
          </motion.p>
        )}
        <SplitHeading as="h1" text={title} className="ph-title" inView={false} delay={0.15} accentLast={accentLast} />
        {intro && (
          <motion.p className="ph-intro" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.45 }}>
            {intro}
          </motion.p>
        )}
        {children && (
          <motion.div className="ph-extra" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}>
            {children}
          </motion.div>
        )}
      </div>
    </header>
  )
}
