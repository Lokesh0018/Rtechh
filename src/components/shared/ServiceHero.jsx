import { m as motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import Counter from '../ui/Counter.jsx'
import { EASE } from '../ui/Reveal.jsx'
import './ServiceHero.css'
import { rsp } from '../ui/Img.jsx'

const places = (s) => (s.split('.')[1] || '').length
const COUNT = { duration: 1.6, repeat: true, margin: '0px 0px -5% 0px' }

/* A statistic that counts up whenever it comes into view, ending on exactly the
   written value: "30+", "2.6-51" (both ends count), "100%", "15,000+". Anything
   that isn't a number is shown as written. */
export function StatValue({ value }) {
  const range = /^([\d.]+)\s*-\s*([\d.]+)(.*)$/.exec(value)
  const single = /^([\d,]*\.?\d+)(.*)$/.exec(value)
  let inner = value
  if (range) {
    inner = (
      <>
        <Counter to={Number(range[1])} decimals={places(range[1])} {...COUNT} />-
        <Counter to={Number(range[2])} decimals={places(range[2])} {...COUNT} />
        {range[3]}
      </>
    )
  } else if (single && !/^(19|20)\d{2}$/.test(value)) {
    // (a year such as "2011" is shown as written, not counted up from 0)
    const raw = single[1]
    inner = (
      <>
        <Counter to={Number(raw.replace(/,/g, ''))} decimals={places(raw)} grouping={raw.includes(',')} {...COUNT} />
        {single[2]}
      </>
    )
  }
  return (
    <dd aria-label={value}>
      <span aria-hidden="true">{inner}</span>
    </dd>
  )
}

/* Service page hero: the service's photograph fills a large rounded card; a soft
   shade on the left only; breadcrumb at the top left inside the card; eyebrow, big
   white heading, description and a light blue pill at the bottom left. Under the
   card, the statistics as one row separated by thin lines.
   Every word and figure is passed in unchanged from the service data. */
export default function ServiceHero({ eyebrow, title, intro, image, imageAlt, crumbs = [], stats = [], focus = '70% 50%' }) {
  const reduce = useReducedMotion()
  const rise = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, ease: EASE, delay },
  })

  return (
    <header className="shx">
      <motion.div
        className="shx-card"
        initial={reduce ? false : { opacity: 0, scale: 0.985 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <motion.img
          className="shx-photo"
          {...rsp(image, '100vw')}
          alt={imageAlt}
          style={{ objectPosition: focus }}
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.8, ease: EASE }}
        />
        <span className="shx-shade" aria-hidden="true" />

        <div className="shx-in">
          <motion.nav className="shx-crumbs" aria-label="Breadcrumb" {...rise(0.15)}>
            <Link to="/">HOME</Link>
            {crumbs.map((c) => (
              <Fragment key={c.label}>
                <ChevronRight size={12} aria-hidden="true" />
                {c.to ? (
                  <Link to={c.to}>{c.label}</Link>
                ) : (
                  <span aria-current="page">{c.label}</span>
                )}
              </Fragment>
            ))}
          </motion.nav>

          <div className="shx-copy">
            <motion.p className="shx-eyebrow" {...rise(0.2)}>
              {eyebrow}
            </motion.p>
            <motion.h1 className="shx-title" {...rise(0.28)}>
              {title}
            </motion.h1>
            <motion.p className="shx-intro" {...rise(0.36)}>
              {intro}
            </motion.p>
            <motion.div {...rise(0.44)}>
              <Link to="/contact" className="shx-pill">
                Discuss Project
                <ArrowUpRight size={16} strokeWidth={2.2} aria-hidden="true" />
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* the statistics: one simple row, thin lines between */}
      {stats.length > 0 && (
        <div className="frame">
          <motion.dl className="shx-stats" {...rise(0.5)}>
            {stats.map((st) => (
              <div key={st.label} className="shx-stat">
                <StatValue value={st.value} />
                <dt>{st.label}</dt>
              </div>
            ))}
          </motion.dl>
        </div>
      )}
    </header>
  )
}
