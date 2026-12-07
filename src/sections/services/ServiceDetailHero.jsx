import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronRight, Home, LayoutGrid } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatValue } from '../../components/shared/ServiceHero.jsx'
import { EASE } from '../../components/ui/Reveal.jsx'
import './ServiceDetailHero.css'
import Img from '../../components/ui/Img.jsx'

/* Individual service page header (2026-12-04), asked for: two photographs in the
   header. Navy ground with a faint blueprint grid, in the same family as the About
   and Services heroes. Left: a breadcrumb (Home › Services › this service), the
   category as a pill, the title with its last word in orange, the intro, two
   buttons and the service's four figures in a row of frosted cards. Right: the two
   photos as a pair — the main header photo large and tall, the second photo smaller,
   overlapping its lower-left corner with a navy ring, each with a small label.
   Phones: the words first, then the pair of photos, the figures two by two.
   Also the Projects page header (its own trail, buttons and photos).
   Every word and figure comes from the service's own data (only the letter case
   of the labels changes). */

const ACRONYMS = /\b(saf|mva|ndt|tph|roi|epc|o&m|pmc|is|astm|din|cons\.)\b/gi
// "MVA CAPACITY RANGE" → "MVA capacity range"; "IS/ASTM/DIN COMPLIANCE" → "IS/ASTM/DIN compliance"
const sentence = (t = '') => {
  const s = t.toLowerCase().replace(ACRONYMS, (m) => (m === 'cons.' ? m : m.toUpperCase()))
  return s.charAt(0).toUpperCase() + s.slice(1)
}

// the default trail and buttons are a service page's; the Projects page passes its own
const SERVICE_ACTIONS = [
  { label: 'Get in Touch', to: '/contact', primary: true },
  { label: 'All Services', to: '/services', icon: LayoutGrid },
]

export default function ServiceDetailHero({
  tag,
  title,
  crumb,
  trail = [{ label: 'Services', to: '/services' }],
  intro,
  stats = [],
  main,
  second,
  actions = SERVICE_ACTIONS,
}) {
  const reduce = useReducedMotion()
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.75, ease: EASE, delay },
  })
  const words = title.split(' ')
  const last = words.pop()
  const long = title.length > 30

  return (
    <header className="sdh">
      <div className="sdh-grid-bg" aria-hidden="true" />
      <div className="frame sdh-in">
        <div className="sdh-copy">
          <motion.nav className="sdh-crumbs" aria-label="Breadcrumb" {...rise(0.05)}>
            <Link to="/" aria-label="Home">
              <Home size={14} aria-hidden="true" />
            </Link>
            {trail.map((t) => (
              <span key={t.to} className="sdh-crumb-step">
                <ChevronRight size={14} aria-hidden="true" />
                <Link to={t.to}>{t.label}</Link>
              </span>
            ))}
            <ChevronRight size={14} aria-hidden="true" />
            <span aria-current="page">{crumb}</span>
          </motion.nav>

          <motion.p className="sdh-label" {...rise(0.12)}>
            <span className="sdh-label-dot" aria-hidden="true" />
            {sentence(tag)}
          </motion.p>
          <motion.h1 className={`sdh-title${long ? ' is-long' : ''}`} {...rise(0.18)}>
            {words.join(' ')} <span>{last}</span>
          </motion.h1>
          {intro && (
            <motion.p className="sdh-intro" {...rise(0.26)}>
              {intro}
            </motion.p>
          )}
          <motion.div className="sdh-actions" {...rise(0.32)}>
            {actions.map(({ label, to, primary, icon: Icon, onClick }) => (
              <Link key={label} to={to} onClick={onClick} className={`sdh-btn ${primary ? 'is-primary' : 'is-ghost'}`}>
                {Icon && <Icon size={17} aria-hidden="true" />}
                {label}
                {primary && <ArrowRight size={18} aria-hidden="true" />}
              </Link>
            ))}
          </motion.div>

          {stats.length > 0 && (
            <motion.dl className="sdh-stats" {...rise(0.4)}>
              {stats.map((st) => (
                <div key={st.label} className="sdh-stat">
                  <StatValue value={st.value} />
                  <dt>{sentence(st.label)}</dt>
                </div>
              ))}
            </motion.dl>
          )}
        </div>

        {/* the two photographs as a pair */}
        <div className={`sdh-media${second ? '' : ' is-single'}`}>
          <motion.figure
            className="sdh-photo is-main"
            initial={reduce ? false : { opacity: 0, x: 40, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 1, ease: EASE, delay: 0.15 }}
          >
            <Img src={main.src} alt={main.alt} style={{ objectPosition: main.focus || '50% 50%' }} fetchPriority="high" />
            {main.label && <figcaption>{main.label}</figcaption>}
          </motion.figure>
          {second && (
            <motion.figure
              className="sdh-photo is-second"
              initial={reduce ? false : { opacity: 0, y: 40, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.9, ease: EASE, delay: 0.45 }}
            >
              <Img src={second.src} alt={second.alt} style={{ objectPosition: second.focus || '50% 50%' }} sizes="(max-width: 899px) 50vw, 30vw" />
              {second.label && <figcaption>{second.label}</figcaption>}
            </motion.figure>
          )}
          <span className="sdh-dots" aria-hidden="true" />
        </div>
      </div>
    </header>
  )
}
