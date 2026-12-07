import { m as motion, useReducedMotion } from 'framer-motion'
import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { ArrowRight, ArrowUp, ArrowUpRight, Code2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BRAND, FOOTER, NAV, TAGLINE } from '../../data/site.js'
import { getLenis } from '../../hooks/useLenis.js'
import BrandLogo from '../ui/BrandLogo.jsx'
import { EASE } from '../ui/Reveal.jsx'
import './Footer.css'

// The animated construction landscape (ported from the SRV project) is a large SVG
// scene: fetch and mount it only when the footer gets near the screen.
const FooterAnimation = lazy(() => import('./FooterAnimation.jsx'))

function useNearScreen(ref) {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) {
      setNear(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        io.disconnect()
      },
      { rootMargin: '800px 0px' },
    )
    // while a page is still loading the footer can sit in view, so only start
    // watching once the visitor scrolls (or a few seconds after load)
    let fallback = 0
    const start = () => {
      window.removeEventListener('scroll', start)
      window.clearTimeout(fallback)
      io.observe(el)
    }
    const arm = () => {
      fallback = window.setTimeout(start, 3000)
    }
    window.addEventListener('scroll', start, { once: true, passive: true })
    if (document.readyState === 'complete') arm()
    else window.addEventListener('load', arm, { once: true })
    return () => {
      window.removeEventListener('scroll', start)
      window.removeEventListener('load', arm)
      window.clearTimeout(fallback)
      io.disconnect()
    }
  }, [ref])
  return near
}

/* Footer (2026-12-02, second pass: asked for a little less height and the earlier
   background back). The earlier left-to-right shade returns: deep navy behind the
   brand column, brightening through blue into sky blue behind the contact details,
   pale blue into soft peach behind the services, a soft white at the right edge.
   Three columns sit on those bands; a thin bottom row carries the copyright, the
   developer credit and back-to-top. Phones stack it (navy brand block on top, light
   below) and leave the services out (asked for earlier: a simple footer on phones). */

const tel = (p) => `tel:${p.replace(/\s/g, '')}`
// "ENGINEERING" → "Engineering"
const titleCase = (s) => s.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase())

const rise = (reduce, i) => ({
  initial: reduce ? false : { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -8% 0px' },
  transition: { duration: 0.6, ease: EASE, delay: i * 0.07 },
})

function toTop() {
  const lenis = getLenis()
  if (lenis) lenis.scrollTo(0)
  else window.scrollTo({ top: 0, behavior: 'smooth' })
}

export default function Footer() {
  const reduce = useReducedMotion()
  const sceneRef = useRef(null)
  const showScene = useNearScreen(sceneRef)

  return (
    <footer className="sf">
      <div className="frame sf-inner">
        <div className="sf-main">
          {/* 1 — navy: logo, quick links, WhatsApp */}
          <motion.div className="sf-brand" {...rise(reduce, 0)}>
            <Link to="/" className="sf-logo" aria-label={`${BRAND} — home`}>
              <BrandLogo width={50} />
              <span>
                <span className="sf-name">{BRAND}</span>
                <span className="sf-tag">{TAGLINE}</span>
              </span>
            </Link>
            <nav aria-label="Quick links">
              {/* (phones only: the links get a heading like "Contact us") */}
              <h2 className="sf-h sf-quick-h">Quick links</h2>
              <ul className="sf-quick">
                {NAV.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to}>{titleCase(l.label)}</Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* (desktop only: a line about the company under the logo) */}
            <p className="sf-about">{FOOTER.summary}</p>
            <a className="sf-wa" href={FOOTER.whatsapp} target="_blank" rel="noopener noreferrer">
              <MessageCircle size={16} aria-hidden="true" />
              Chat on WhatsApp
            </a>
          </motion.div>

          {/* 2 — sky blue: contact details */}
          <motion.div className="sf-col sf-contact-col" {...rise(reduce, 1)}>
            <h2 className="sf-h">{titleCase(FOOTER.contactHeading)}</h2>
            <ul className="sf-contact">
              <li>
                <span className="sf-ico" aria-hidden="true">
                  <Phone size={15} />
                </span>
                <span className="sf-phones">
                  {FOOTER.phones.map((p) => (
                    <a key={p} href={tel(p)}>
                      {p}
                    </a>
                  ))}
                </span>
              </li>
              <li>
                <span className="sf-ico" aria-hidden="true">
                  <Mail size={15} />
                </span>
                <a href={`mailto:${FOOTER.email}`}>{FOOTER.email}</a>
              </li>
              <li>
                <span className="sf-ico" aria-hidden="true">
                  <MapPin size={15} />
                </span>
                <address>{FOOTER.address}</address>
              </li>
            </ul>
          </motion.div>

          {/* 3 — pale blue into peach: services */}
          <motion.nav className="sf-col sf-services" aria-label="Our services" {...rise(reduce, 2)}>
            <h2 className="sf-h">Our Services</h2>
            <ul className="sf-list">
              {FOOTER.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>
                    <ArrowRight size={13} aria-hidden="true" />
                    <span>{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {/* the setting sun of the landscape below, just under "Complete EPC Projects" (desktop) */}
            <span className="sf-sun" aria-hidden="true" />
          </motion.nav>
        </div>

      </div>

      {/* animated construction landscape, in its own strip above the bottom row */}
      <div className="sf-scene" ref={sceneRef}>
        {showScene && (
          <Suspense fallback={null}>
            <FooterAnimation />
          </Suspense>
        )}
      </div>

      <div className="frame">
        {/* bottom row */}
        <div className="sf-base">
          <p className="sf-copy">{FOOTER.copyright}</p>
          <a
            className="sf-credit"
            href={FOOTER.credit.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${FOOTER.credit.label} ${FOOTER.credit.name} (opens in a new tab)`}
          >
            <span className="sf-credit-ico" aria-hidden="true">
              <Code2 size={14} />
            </span>
            <span className="sf-credit-label">{FOOTER.credit.label}</span>
            <strong className="sf-credit-name">{FOOTER.credit.name}</strong>
            <ArrowUpRight size={14} className="sf-credit-arrow" aria-hidden="true" />
          </a>
          <button type="button" className="sf-top" onClick={toTop}>
            Back to top
            <span className="sf-top-ico" aria-hidden="true">
              <ArrowUp size={15} />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
