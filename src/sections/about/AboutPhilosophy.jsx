import { motion, useReducedMotion } from 'framer-motion'
import { EASE } from '../../components/ui/Reveal.jsx'
import './AboutPhilosophy.css'

/* About — philosophy as a split screen: THINK FERRO and THINK FUTURE side by side at
   a fixed 50/50, each on plain colour, no photo (asked for): THINK FERRO in the
   logo's orange, THINK FUTURE in R TECHH blue, with a thin divider between them. All the text
   shows at once, centred and starting at the same line in both halves: label, title,
   short line, sub-heading, paragraphs and the points as matching boxes (with their
   descriptions where they have one).
   All wording comes from ABOUT_PAGE.philosophy. Earlier version:
   backups/philosophy_2026-11-13. */

function Half({ ph, i, reduce }) {
  const future = i > 0
  // "Smart Furnaces — Real-time …" → name and description
  const points = ph.points.map((p) => {
    const [name, desc] = p.split(/\s+—\s+/)
    return { name, desc }
  })
  return (
    <article className={`aph-half ${future ? 'is-future' : 'is-ferro'}`}>
      <span className="aph-tint" aria-hidden="true" />

      <motion.div
        className="aph-content"
        initial={reduce ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        transition={{ duration: 0.8, ease: EASE, delay: i * 0.12 }}
      >
        <p className="aph-label">{ph.label}</p>
        <h3 className="aph-title">{ph.title}</h3>
        <p className="aph-lead">{ph.lead}</p>
        <p className="aph-head">{ph.heading}</p>
        {ph.paragraphs.map((p) => (
          <p key={p.slice(0, 24)} className="aph-p">
            {p}
          </p>
        ))}
        <ul className="aph-pills">
          {points.map((p) => (
            <li key={p.name} className={p.desc ? 'has-desc' : ''}>
              <strong>{p.name}</strong>
              {p.desc && <span>{p.desc}</span>}
            </li>
          ))}
        </ul>
      </motion.div>
    </article>
  )
}

export default function AboutPhilosophy({ philosophy }) {
  const reduce = useReducedMotion()
  return (
    <section className="aph" aria-label="Our philosophy">
      <div className="aph-split">
        {philosophy.slice(0, 2).map((ph, i) => (
          <Half key={ph.title} ph={ph} i={i} reduce={reduce} />
        ))}
      </div>
    </section>
  )
}
