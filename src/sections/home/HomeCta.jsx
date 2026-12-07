import { ArrowRight, ArrowUpRight, Mail, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal } from '../../components/ui/Reveal.jsx'
import { CTA, METRICS } from '../../data/home.js'
import { FOOTER } from '../../data/site.js'
import './HomeCta.css'
import Img from '../../components/ui/Img.jsx'

/* Closing call to action (home), redesigned 2026-12-02: a floating navy card on the
   light page, in the same navy / blue / orange as the top bar and the metrics band.
   Left: label, heading, text, two buttons and a quick call / email row.
   Right: the site photo in a rounded frame with two frosted stat chips. */

// "EXPLORE OUR CAPABILITIES" → "Explore Our Capabilities"
// (only after a space or at the start, so "LET'S" becomes "Let's", not "Let'S")
const title = (s) => s.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase())

// "READY TO EXECUTE YOUR INDUSTRIAL PROJECT?" → white first part, blue last two words
function Heading({ text }) {
  const words = text.split(' ')
  const cut = Math.max(words.length - 2, 1)
  return (
    <>
      {words.slice(0, cut).join(' ')} <span className="cta2-hl">{words.slice(cut).join(' ')}</span>
    </>
  )
}

const [range, years] = METRICS.items
const STATS = [
  { value: `${range.from}–${range.to}`, unit: range.unit, caption: 'SAF design range', pos: 'is-a' },
  { value: `${years.to}${years.suffix}`, unit: years.unit, caption: 'Of execution expertise', pos: 'is-b' },
]

export default function HomeCta() {
  const phone = FOOTER.phones[0]
  return (
    <section className="cta2" id="cta" aria-labelledby="cta-h">
      <div className="frame">
        <div className="cta2-card">
          <div className="cta2-grid" aria-hidden="true" />
          <div className="cta2-glow" aria-hidden="true" />

          <div className="cta2-copy">
            <Reveal as="p" className="cta2-label">
              <span className="cta2-label-dot" aria-hidden="true" />
              {title(CTA.label)}
            </Reveal>
            <Reveal as="h2" id="cta-h" delay={0.05} className="cta2-heading">
              <Heading text={CTA.heading} />
            </Reveal>
            <Reveal as="p" delay={0.1} className="cta2-text">
              {CTA.text}
            </Reveal>

            <Reveal delay={0.15} className="cta2-actions">
              {CTA.actions.map((a) => (
                <Link key={a.label} to={a.to} className={`cta2-btn ${a.primary ? 'is-primary' : 'is-ghost'}`}>
                  <span>{title(a.label)}</span>
                  {a.primary ? <ArrowRight size={18} aria-hidden="true" /> : <ArrowUpRight size={18} aria-hidden="true" />}
                </Link>
              ))}
            </Reveal>

            <Reveal delay={0.2} className="cta2-contact">
              <a href={`tel:${phone.replace(/\s/g, '')}`} className="cta2-reach">
                <span className="cta2-reach-ico" aria-hidden="true">
                  <Phone size={16} />
                </span>
                <span>
                  <small>Call us</small>
                  {phone}
                </span>
              </a>
              <a href={`mailto:${FOOTER.email}`} className="cta2-reach">
                <span className="cta2-reach-ico" aria-hidden="true">
                  <Mail size={16} />
                </span>
                <span>
                  <small>Email us</small>
                  {FOOTER.email}
                </span>
              </a>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="cta2-media">
            <Img src={CTA.image} alt="R TECHH structural steel erection on site, with a mobile crane" loading="lazy" />
            <div className="cta2-media-shade" aria-hidden="true" />
            {STATS.map((s) => (
              <div key={s.caption} className={`cta2-stat ${s.pos}`}>
                <strong>
                  {s.value}
                  <em>{s.unit}</em>
                </strong>
                <span>{s.caption}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
