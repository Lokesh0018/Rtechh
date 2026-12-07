import { m as motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ChevronRight, Globe2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { getLenis } from '../../hooks/useLenis.js'
import Counter from '../ui/Counter.jsx'
import { EASE } from '../ui/Reveal.jsx'
import SplitHeading from '../ui/SplitHeading.jsx'
import './ProjectsHero.css'
import { rsp } from '../ui/Img.jsx'

/* Projects page header. The portfolio dial is drawn from the project records themselves:
   commissioned and ongoing shares of the total, and the countries worked in. */

export const COUNTRY_CODE = {
  India: 'IN',
  Oman: 'OM',
  Zambia: 'ZM',
  'United Arab Emirates (Dubai)': 'AE',
  Bhutan: 'BT',
  Bangladesh: 'BD',
  Georgia: 'GE',
  Egypt: 'EG',
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  const head = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 70
  const top = el.getBoundingClientRect().top + window.scrollY - head
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(top)
  else window.scrollTo({ top, behavior: 'smooth' })
}

const R = 64
const C = 2 * Math.PI * R
const GAP = 0.012 // gap between the two arcs, as a share of the ring

export default function ProjectsHero({ eyebrow, title, intro, image, imageAlt, total, ongoing, commissioned, countries }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const [hot, setHot] = useState(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '14%'])

  const shareC = commissioned / total
  const shareO = ongoing / total
  const pct = (v) => Math.round((v / total) * 100)
  // arcs start at 12 o'clock: commissioned first, then ongoing
  const arcs = [
    { id: 'commissioned', share: shareC, from: 0, label: 'COMMISSIONED', value: commissioned },
    { id: 'ongoing', share: shareO, from: shareC, label: 'ONGOING', value: ongoing },
  ]

  return (
    <header ref={ref} className="pjh">
      <motion.div className="pjh-media" style={reduce ? undefined : { y: photoY }} aria-hidden="true">
        <motion.img
          {...rsp(image, '100vw')}
          alt=""
          initial={reduce ? false : { scale: 1.14, opacity: 0 }}
          animate={{ scale: 1.04, opacity: 1 }}
          transition={{ duration: 2.2, ease: EASE }}
        />
      </motion.div>
      <div className="pjh-grade" aria-hidden="true" />
      <div className="pjh-grid" aria-hidden="true" />
      {!reduce && <span className="pjh-beam" aria-hidden="true" />}

      <div className="frame pjh-layout">
        <div className="pjh-copy">
          <nav className="pjh-crumbs" aria-label="Breadcrumb">
            <Link to="/">HOME</Link>
            <ChevronRight size={13} aria-hidden="true" />
            <span aria-current="page">PROJECTS</span>
          </nav>
          <motion.p className="pjh-eyebrow" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.1 }}>
            <span className="pjh-tick" aria-hidden="true" />
            {eyebrow}
          </motion.p>
          <SplitHeading as="h1" text={title} className="pjh-title" inView={false} delay={0.15} accentLast={1} />
          <motion.p className="pjh-intro" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.45 }}>
            {intro}
          </motion.p>
          <motion.div className="pjh-actions" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}>
            <button type="button" className="chamfer chamfer-primary" onClick={() => scrollToId('project-register')}>
              BROWSE {total} PROJECTS <ArrowDown size={17} aria-hidden="true" />
            </button>
            <button type="button" className="chamfer chamfer-ghost" onClick={() => scrollToId('global-presence')}>
              <Globe2 size={17} aria-hidden="true" /> GLOBAL FOOTPRINT
            </button>
          </motion.div>
          <p className="pjh-caption">
            <span className="pjh-live" aria-hidden="true" />
            {imageAlt}
          </p>
        </div>

        {/* portfolio dial */}
        <motion.aside
          className="pjh-dial"
          aria-label="Portfolio status"
          initial={reduce ? false : { opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.35 }}
        >
          <span className="pjh-dial-mark is-tl" aria-hidden="true" />
          <span className="pjh-dial-mark is-br" aria-hidden="true" />
          <p className="pjh-dial-head">
            PORTFOLIO STATUS
            <span>{total} RECORDS</span>
          </p>

          <div className="pjh-dial-body">
            <div className={`pjh-ring ${hot ? `is-${hot}` : ''}`}>
              <svg viewBox="0 0 160 160" aria-hidden="true">
                <circle className="pjh-ring-track" cx="80" cy="80" r={R} />
                {/* tick marks round the dial */}
                {Array.from({ length: 60 }, (_, k) => (
                  <line key={k} className={`pjh-ring-tick ${k % 5 ? '' : 'is-major'}`} x1="80" y1={k % 5 ? 4 : 2} x2="80" y2="9" transform={`rotate(${k * 6} 80 80)`} />
                ))}
                {arcs.map((a, k) => (
                  <motion.circle
                    key={a.id}
                    className={`pjh-arc is-${a.id}`}
                    cx="80"
                    cy="80"
                    r={R}
                    transform={`rotate(${-90 + a.from * 360} 80 80)`}
                    strokeDasharray={`${C} ${C}`}
                    initial={reduce ? false : { strokeDashoffset: C }}
                    animate={{ strokeDashoffset: C - (a.share - GAP) * C }}
                    transition={{ duration: 1.6, ease: EASE, delay: 0.7 + k * 0.5 }}
                    onPointerEnter={() => setHot(a.id)}
                    onPointerLeave={() => setHot(null)}
                  />
                ))}
              </svg>
              <div className="pjh-ring-core">
                <span className="pjh-ring-n">
                  <Counter to={total} duration={1.6} />
                </span>
                <span className="pjh-ring-label">PROJECT RECORDS</span>
              </div>
            </div>

            <dl className="pjh-legend">
              {arcs.map((a) => (
                <div key={a.id} className={`pjh-leg is-${a.id} ${hot === a.id ? 'is-hot' : ''}`} onPointerEnter={() => setHot(a.id)} onPointerLeave={() => setHot(null)}>
                  <dt>
                    <span className="pjh-swatch" aria-hidden="true" />
                    {a.label}
                  </dt>
                  <dd>
                    <Counter to={a.value} duration={1.4} />
                    <span className="pjh-pct">{pct(a.value)}%</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="pjh-countries">
            <p className="pjh-countries-head">
              <Counter to={countries.length} duration={1.2} /> COUNTRIES
            </p>
            <ul>
              {countries.map((c, k) => (
                <motion.li
                  key={c}
                  title={c}
                  initial={reduce ? false : { opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 1.2 + k * 0.08 }}
                >
                  <abbr title={c}>{COUNTRY_CODE[c] || c.slice(0, 2).toUpperCase()}</abbr>
                </motion.li>
              ))}
            </ul>
          </div>
        </motion.aside>
      </div>
    </header>
  )
}
