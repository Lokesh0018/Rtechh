import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Award, CalendarDays, CheckCircle2, Gauge, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatValue } from '../../components/shared/ServiceHero.jsx'
import { EASE } from '../../components/ui/Reveal.jsx'
import './AboutHero.css'
import Img from '../../components/ui/Img.jsx'

/* About page header (2026-12-02): its own split hero instead of the shared photo
   header, so the words no longer sit over the busy site photo. Navy ground with a
   faint blueprint grid; the team photo is the background, filling the right
   two-thirds and fading into the navy behind the words (asked for: the photo in the
   background). On the left a pill label, "ABOUT R TECHH" in the logo's colours, the
   intro, two buttons and three frosted figure cards; a frosted "Est. 2026" badge on
   the photo. Phones: the photo behind everything under a deeper shade. */

// strengths shown as chips under the intro (R TECHH's own facts from the site)
const STRENGTHS = ['SAF & Ferro Alloy specialists', 'In-house Vizag workshop', 'India + International projects']
// an icon per figure card, in order: founded, years, design range
const STAT_ICONS = [CalendarDays, Award, Gauge]

const titleCase = (t) => t.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase())
// "YEARS OF EXPERTISE" → "Years of expertise"; "SAF DESIGN RANGE" → "SAF design range"
const sentence = (t) => {
  const s = t.toLowerCase().replace(/\bsaf\b/g, 'SAF').replace(/\bmva\b/g, 'MVA')
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/· (\w)/g, (m, c) => '· ' + c.toUpperCase())
}

export default function AboutHero({ eyebrow, title, intro, image, imageAlt, focus = '50% 50%', stats = [] }) {
  const reduce = useReducedMotion()
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: EASE, delay },
  })

  return (
    <header className="abh">
      {/* the team photo as the header's background: it fills the right two-thirds and
          fades into the navy behind the words, so the engineers stay clear of the text */}
      <motion.div
        className="abh-bg"
        initial={reduce ? false : { opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <Img src={image} alt={imageAlt} style={{ objectPosition: focus }} fetchPriority="high" />
      </motion.div>
      <span className="abh-shade" aria-hidden="true" />
      <div className="abh-grid-bg" aria-hidden="true" />
      <div className="frame abh-in">
        <div className="abh-copy">
          <motion.p className="abh-label" {...rise(0.1)}>
            <span className="abh-label-dot" aria-hidden="true" />
            {titleCase(eyebrow)}
          </motion.p>
          {/* "ABOUT" white, "R" in blue and "TECHH" in orange, like the logo */}
          <motion.h1 className="abh-title" aria-label={title} {...rise(0.18)}>
            About{' '}
            <span className="abh-name">
              <span className="abh-r">R</span> <span className="abh-t">TECHH</span>
            </span>
          </motion.h1>
          <motion.span className="abh-accent" aria-hidden="true" {...rise(0.24)} />
          <motion.p className="abh-intro" {...rise(0.28)}>
            {intro}
          </motion.p>
          <motion.ul className="abh-chips" {...rise(0.32)}>
            {STRENGTHS.map((t) => (
              <li key={t}>
                <CheckCircle2 size={15} aria-hidden="true" />
                {t}
              </li>
            ))}
          </motion.ul>
          <motion.div className="abh-actions" {...rise(0.4)}>
            <Link to="/contact" className="abh-btn is-primary">
              Get in Touch
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link to="/services" className="abh-btn is-ghost">
              Our Services
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </motion.div>
        </div>


        <motion.span className="abh-badge" {...rise(0.6)}>
          <MapPin size={15} aria-hidden="true" />
          <span>
            <b>Est. 2026</b>
            Visakhapatnam, India
          </span>
        </motion.span>

        {stats.length > 0 && (
          <motion.dl className="abh-stats" {...rise(0.5)}>
            {stats.map((st, k) => {
              const Icon = STAT_ICONS[k] || Award
              return (
                <div key={st.label} className="abh-stat">
                  <span className="abh-stat-ico" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <StatValue value={st.value} />
                  <dt>{sentence(st.label)}</dt>
                </div>
              )
            })}
          </motion.dl>
        )}
      </div>

    </header>
  )
}
