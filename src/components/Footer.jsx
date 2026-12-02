import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BRAND, FOOTER, NAV, TAGLINE } from '../data/home.js'
import BrandLogo from './BrandLogo.jsx'
import { EASE } from './Reveal.jsx'
import './footerBands.css'

/* Footer, compact (asked for: half the height): on one smooth shade, deep navy
   behind the logo, name and the quick links; steel into light blue behind the
   contact details (email and phones on one line); pale blue behind the services
   (two columns of four); a thin bottom row with the copyright and "Designed by
   SHM". Phones stack it and leave the services out (asked for: a simple footer).
   (Earlier footers: backups/Footer_2026-11-14.jsx with footer.css.) */

const tel = (p) => `tel:${p.replace(/\s/g, '')}`
// "ENGINEERING" → "Engineering"
const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

const col = (reduce, i) => ({
  initial: reduce ? false : { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -8% 0px' },
  transition: { duration: 0.7, ease: EASE, delay: i * 0.08 },
})

export default function Footer() {
  const reduce = useReducedMotion()

  return (
    <footer className="fq">
      <div className="fq-grid">
        {/* 1 — dark blue */}
        <div className="fq-col fq-c1">
          <motion.div {...col(reduce, 0)}>
            <Link to="/" className="fq-logo" aria-label={`${BRAND} — home`}>
              <BrandLogo width={50} />
              <span>
                <span className="fq-name">{BRAND}</span>
                <span className="fq-tag">{TAGLINE}</span>
              </span>
            </Link>
            {/* the quick links, under the logo on the navy (the summary paragraph was
                taken out to halve the footer's height: asked for; its words stay in
                FOOTER.summary) */}
            <nav className="fq-quick" aria-label="Quick links">
              {NAV.map((l) => (
                <Link key={l.label} to={l.to}>
                  {titleCase(l.label)}
                </Link>
              ))}
            </nav>
          </motion.div>
        </div>

        {/* 2 — light */}
        <div className="fq-col fq-c2">
          <motion.div {...col(reduce, 1)}>
            <h2 className="fq-h">{FOOTER.contactHeading}</h2>
            <ul className="fq-contact">
              <li>
                <span className="fq-ico">
                  <Mail size={15} aria-hidden="true" />
                </span>
                <a href={`mailto:${FOOTER.email}`}>{FOOTER.email}</a>
              </li>
              <li>
                <span className="fq-ico">
                  <Phone size={15} aria-hidden="true" />
                </span>
                <span className="fq-phones">
                  {FOOTER.phones.map((p) => (
                    <a key={p} href={tel(p)}>
                      {p}
                    </a>
                  ))}
                </span>
              </li>
              <li>
                <span className="fq-ico">
                  <MapPin size={15} aria-hidden="true" />
                </span>
                <address>{FOOTER.address}</address>
              </li>
            </ul>
          </motion.div>
        </div>

        {/* 3 — orange */}
        <div className="fq-col fq-c3">
          <motion.div {...col(reduce, 2)}>
            <h2 className="fq-h">OUR SERVICES</h2>
            <ul className="fq-links">
              {FOOTER.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to}>
                    <ArrowRight size={13} aria-hidden="true" />
                    <span>{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {/* bottom row: copyright on the navy, "Designed by SHM" in the middle (asked) */}
        <p className="fq-base fq-b1">{FOOTER.copyright}</p>
        <p className="fq-base fq-credit">
          {FOOTER.credit.label}{' '}
          <a href={FOOTER.credit.href} target="_blank" rel="noopener noreferrer" aria-label={`${FOOTER.credit.name} Technologies website (opens in a new tab)`}>
            <strong>{FOOTER.credit.name}</strong>
          </a>
        </p>
      </div>
    </footer>
  )
}
