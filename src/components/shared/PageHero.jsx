import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, CalendarDays, Globe2, Layers, PencilRuler } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import StatValue from '../ui/StatValue.jsx'
import { EASE } from '../ui/Reveal.jsx'
import { getLenis } from '../../hooks/useLenis.js'
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js'
import './PageHero.css'
import Img, { srcSetOf } from '../ui/Img.jsx'

/* Services page header (2026-12-04): its own hero instead of the shared photo header,
   in the same family as the About hero. Navy ground with a faint blueprint grid; the
   furnace plant with its overhead crane is the background across the whole header. Left: a pill label, "Services &
   Capabilities", two buttons and three frosted figure cards (the service and
   capability counts come from the data). The photo is shown clearly across the
   whole header (asked for): only a soft shade on the left, behind the words.
   (The service index panel on the right was removed: asked for.)
   Also the Projects page header (asked for: like the Services page): it passes its
   own label, title, intro line, figures and buttons, and `places` (the countries,
   each with its flag) for a wider card with the flags; `variant="projects"` adds
   a slow zoom on the photo (paused off screen) and thin orange corner marks. */

export default function PageHero({
  services = [],
  capabilities = [],
  image,
  imageAlt,
  focus = '50% 50%',
  listId,
  label = 'Our Core Services',
  title = 'Services &',
  accent = 'Capabilities',
  intro,
  stats: ownStats,
  primary = 'Explore Services',
  scrollOffset = -70, // a list with its own scroll-margin-top passes 0
  places, // [{ name, flag }]: a card with the count and the flags
  variant,
  imagePhone, // an upright photo for phones and upright tablets
  phoneArt, // phones only: a picture shown whole at the centre, edges faded into the background (Global: the map)
  focusPhone,
  secondary = { label: 'Get in Touch', to: '/contact' },
  extra, // anything more under the buttons (Contact: the quick-contact card)
}) {
  const reduce = useReducedMotion()
  const heroRef = useRef(null)
  usePauseOffscreen(heroRef)
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: EASE, delay },
  })
  const stats = ownStats || [
    { Icon: Layers, value: services.length, label: 'Core services' },
    { Icon: PencilRuler, value: capabilities.length, label: 'Engineering capabilities' },
    { Icon: CalendarDays, value: '2026', label: 'Delivering since' },
  ]
  const toList = (e) => {
    const el = document.getElementById(listId)
    if (!el) return
    e.preventDefault()
    // through the page's smooth scrolling when it is on, just under the header
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(el, { offset: scrollOffset, immediate: !!reduce })
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <header ref={heroRef} className={`svh${variant ? ` is-${variant}` : ''}`}>
      <motion.div
        className="svh-bg"
        initial={reduce ? false : { opacity: 0, scale: 1.05 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <picture>
          {imagePhone && <source media="(max-width: 899px)" srcSet={srcSetOf(imagePhone) || imagePhone} sizes="100vw" />}
          <Img src={image} alt={imageAlt} style={{ objectPosition: focus, '--focus-phone': focusPhone || focus }} fetchPriority="high" />
        </picture>
        {phoneArt && <img className="svh-phone-art" src={phoneArt} alt="" aria-hidden="true" fetchPriority="high" />}
      </motion.div>
      <span className="svh-shade" aria-hidden="true" />
      <div className="svh-grid-bg" aria-hidden="true" />
      {variant && (
        <span className="svh-marks" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
      )}

      <div className="frame svh-in">
        <div className="svh-copy">
          <motion.p className="svh-label" {...rise(0.1)}>
            <span className="svh-label-dot" aria-hidden="true" />
            {label}
          </motion.p>
          <motion.h1 className="svh-title" {...rise(0.18)}>
            {title} <span>{accent}</span>
          </motion.h1>
          <motion.span className="svh-accent" aria-hidden="true" {...rise(0.24)} />
          {intro && (
            <motion.p className="svh-intro" {...rise(0.28)}>
              {intro}
            </motion.p>
          )}
          <motion.div className="svh-actions" {...rise(0.32)}>
            <a href={`#${listId}`} className="svh-btn is-primary" onClick={toList}>
              {primary}
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <Link to={secondary.to} className="svh-btn is-ghost">
              {secondary.label}
              <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </motion.div>

          {(stats.length > 0 || places?.length > 0) && (
            <motion.dl className={`svh-stats${stats.length >= 4 ? ' is-four' : ''}`} style={{ '--n': Math.min(stats.length || 1, 4) }} {...rise(0.42)}>
              {stats.map(({ Icon, value, label }) => (
                <div key={label} className="svh-stat">
                  <span className="svh-stat-ico" aria-hidden="true">
                    <Icon size={17} />
                  </span>
                  <StatValue value={String(value)} />
                  <dt>{label}</dt>
                </div>
              ))}
              {places?.length > 0 && (
                <div className="svh-stat is-places">
                  <div className="svh-places-top">
                    <span className="svh-stat-ico" aria-hidden="true">
                      <Globe2 size={17} />
                    </span>
                    <div>
                      <dd>{places.length}</dd>
                      <dt>Countries</dt>
                    </div>
                  </div>
                  <ul className="svh-flags" aria-label={places.map((p) => p.name).join(', ')}>
                    {places.map((p, i) => (
                      <motion.li
                        key={p.name}
                        title={p.name}
                        initial={reduce ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: EASE, delay: 0.6 + i * 0.06 }}
                      >
                        <Img src={`/images/flags/${p.flag}.svg`} alt="" />
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}
            </motion.dl>
          )}
          {extra && <motion.div {...rise(0.42)}>{extra}</motion.div>}
        </div>

      </div>
    </header>
  )
}
