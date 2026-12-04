import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, CalendarDays, Layers, PencilRuler } from 'lucide-react'
import { Link } from 'react-router-dom'
import { EASE } from '../../components/ui/Reveal.jsx'
import { getLenis } from '../../hooks/useLenis.js'
import './ServicesHero.css'

/* Services page header (2026-12-04): its own hero instead of the shared photo header,
   in the same family as the About hero. Navy ground with a faint blueprint grid; the
   furnace plant with its overhead crane is the background across the whole header. Left: a pill label, "Services &
   Capabilities", two buttons and three frosted figure cards (the service and
   capability counts come from the data). The photo is shown clearly across the
   whole header (asked for): only a soft shade on the left, behind the words.
   (The service index panel on the right was removed: asked for.) */

export default function ServicesHero({ services, capabilities, image, imageAlt, focus = '50% 50%', listId }) {
  const reduce = useReducedMotion()
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: EASE, delay },
  })
  const stats = [
    { Icon: Layers, value: services.length, label: 'Core services' },
    { Icon: PencilRuler, value: capabilities.length, label: 'Engineering capabilities' },
    { Icon: CalendarDays, value: '2011', label: 'Delivering since' },
  ]
  const toList = (e) => {
    const el = document.getElementById(listId)
    if (!el) return
    e.preventDefault()
    // through the page's smooth scrolling when it is on, just under the header
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(el, { offset: -70, immediate: !!reduce })
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <header className="svh">
      <motion.div
        className="svh-bg"
        initial={reduce ? false : { opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <img src={image} alt={imageAlt} style={{ objectPosition: focus }} fetchPriority="high" />
      </motion.div>
      <span className="svh-shade" aria-hidden="true" />
      <div className="svh-grid-bg" aria-hidden="true" />

      <div className="frame svh-in">
        <div className="svh-copy">
          <motion.p className="svh-label" {...rise(0.1)}>
            <span className="svh-label-dot" aria-hidden="true" />
            Our Core Services
          </motion.p>
          <motion.h1 className="svh-title" {...rise(0.18)}>
            Services &amp; <span>Capabilities</span>
          </motion.h1>
          <motion.span className="svh-accent" aria-hidden="true" {...rise(0.24)} />
          <motion.div className="svh-actions" {...rise(0.32)}>
            <a href={`#${listId}`} className="svh-btn is-primary" onClick={toList}>
              Explore Services
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <Link to="/contact" className="svh-btn is-ghost">
              Get in Touch
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </motion.div>

          <motion.dl className="svh-stats" {...rise(0.42)}>
            {stats.map(({ Icon, value, label }) => (
              <div key={label} className="svh-stat">
                <span className="svh-stat-ico" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <dd>{value}</dd>
                <dt>{label}</dt>
              </div>
            ))}
          </motion.dl>
        </div>

      </div>
    </header>
  )
}
