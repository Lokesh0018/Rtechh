import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo.jsx'
import { Label, Reveal } from '../components/Reveal.jsx'
import TwoTone from '../components/TwoTone.jsx'
import { CTA } from '../data/home.js'
import './cta.css'

// "EXPLORE OUR CAPABILITIES" → "Explore Our Capabilities"
const title = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

export default function Cta() {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-9%', '9%'])

  return (
    <section ref={ref} className="cta" id="cta" aria-labelledby="cta-h">
      <motion.img className="cta-bg" src={CTA.image} alt="" loading="lazy" style={reduce ? undefined : { y }} />
      <div className="cta-shade" aria-hidden="true" />
      {/* the page's one large warm moment: molten glow rising from the bottom */}
      <div className="cta-molten" aria-hidden="true" />
      <div className="frame cta-inner">
        <Label>{CTA.label}</Label>
        <Reveal as="h2" id="cta-h" className="cta-heading">
          <TwoTone text={CTA.heading} blue={2} stacked={false} />
        </Reveal>
        <Reveal as="p" delay={0.1} className="cta-text">
          <span className="hero-text-bar" aria-hidden="true" />
          {CTA.text}
        </Reveal>
        <Reveal delay={0.18} className="cta-actions">
          {/* soft pill buttons with the arrow in a round button at the end */}
          {CTA.actions.map((a) => (
            <Link key={a.label} to={a.to} className={`cta-btn ${a.primary ? 'is-solid' : 'is-light'}`}>
              <span>{title(a.label)}</span>
              {/* the R TECHH logo in the round button at the end */}
              <span className="cta-btn-ico" aria-hidden="true">
                <BrandLogo width={30} />
              </span>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
