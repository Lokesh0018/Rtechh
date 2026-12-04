import { motion, useReducedMotion } from 'framer-motion'
import { EASE } from '../../components/ui/Reveal.jsx'
import './EngineeringSimple.css'

const rise = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.6, ease: EASE, delay },
})

/* Engineering page, the six disciplines kept simple: a heading, then plain cards in
   a grid, each with its own real site photograph, the small area label, the title
   and the short text. (No tabs, "next pillar" button or tag lists.) */
export function EngineeringPillars({ pillars }) {
  const reduce = useReducedMotion()
  const words = pillars.title.split(' ')
  const head = words.slice(0, -2).join(' ')
  const tail = words.slice(-2).join(' ')
  return (
    <section id="eng-capabilities" className="egp">
      <div className="frame">
        <motion.p className="egp-eyebrow" {...rise(reduce)}>
          {pillars.label}
        </motion.p>
        <motion.h2 className="egp-heading" {...rise(reduce, 0.05)}>
          {head} <span>{tail}</span>
        </motion.h2>
        <motion.p className="egp-sub" {...rise(reduce, 0.1)}>
          {pillars.text}
        </motion.p>

        <ul className="egp-grid">
          {pillars.items.map((it, i) => (
            <motion.li key={it.title} className="egp-card" {...rise(reduce, (i % 3) * 0.06)}>
              <figure className="egp-photo">
                <img src={it.image} alt={it.alt} loading="lazy" />
              </figure>
              <div className="egp-body">
                <p className="egp-area">{it.area}</p>
                <h3 className="egp-title">{it.title}</h3>
                <p className="egp-text">{it.text}</p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
