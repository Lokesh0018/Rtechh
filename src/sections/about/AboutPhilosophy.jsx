import { m as motion, useReducedMotion } from 'framer-motion'
import { BadgeCheck, Cpu, Factory, Flame, Leaf, Route, Sparkles } from 'lucide-react'
import { EASE } from '../../components/ui/Reveal.jsx'
import './AboutPhilosophy.css'

/* About — philosophy (2026-12-04, redesigned): two cards side by side on navy,
   THINK FERRO in orange and THINK FUTURE in blue. Each card: an icon tile and the
   label, the title with its second word in the card's colour, the lead as a quote
   with a coloured bar, the sub-heading, the paragraphs, and the points as rows with
   their own icons (with descriptions where they have one). A large outlined word
   ("Ferro" / "Future") sits faintly in the top corner; on hover the card lifts and its
   top line glows. Phones: the cards stack.
   All wording comes from ABOUT_PAGE.philosophy (only the letter case changes).
   (Earlier: a plain orange / blue 50-50 split.) */

const ICON = [Flame, Sparkles] // the card's own icon tile
const POINT_ICONS = [
  [Route, Factory, BadgeCheck], // concept to commissioning, in-house fabrication, quality
  [Cpu, Leaf], // smart furnaces, green energy
]

const titleCase = (t) =>
  t
    .toLowerCase()
    .replace(/(^|\s)\w/g, (c) => c.toUpperCase())
    .replace(/ (Of|And|The) /g, (m) => m.toLowerCase())
const sentence = (t) => t.charAt(0) + t.slice(1).toLowerCase()

function Card({ ph, i, reduce }) {
  const future = i > 0
  const Icon = ICON[i] || Flame
  const [first, ...rest] = titleCase(ph.title).split(' ')
  const word = rest.join(' ')
  // "Smart Furnaces — Real-time …" → name and description
  const points = ph.points.map((p) => {
    const [name, desc] = p.split(/\s+—\s+/)
    return { name, desc }
  })

  return (
    <motion.article
      className={`aph-card ${future ? 'is-future' : 'is-ferro'}`}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.75, ease: EASE, delay: i * 0.12 }}
    >
      <span className="aph-word" aria-hidden="true">
        {word}
      </span>

      <div className="aph-top">
        <span className="aph-ico" aria-hidden="true">
          <Icon size={22} />
        </span>
        <p className="aph-label">{titleCase(ph.label)}</p>
      </div>

      <h3 className="aph-title">
        {first} <span>{word}</span>
      </h3>
      <p className="aph-lead">{ph.lead}</p>

      <p className="aph-head">{sentence(ph.heading)}</p>
      {ph.paragraphs.map((p) => (
        <p key={p.slice(0, 24)} className="aph-p">
          {p}
        </p>
      ))}

      <ul className={`aph-points${points.some((p) => p.desc) ? ' has-desc' : ''}`}>
        {points.map((p, k) => {
          const PIcon = POINT_ICONS[i]?.[k] || BadgeCheck
          return (
            <motion.li
              key={p.name}
              initial={reduce ? false : { opacity: 0, x: -14 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '0px 0px -6% 0px' }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.25 + k * 0.08 }}
            >
              <span className="aph-pico" aria-hidden="true">
                <PIcon size={18} />
              </span>
              <span className="aph-ptext">
                <strong>{p.name}</strong>
                {p.desc && <span>{p.desc}</span>}
              </span>
            </motion.li>
          )
        })}
      </ul>
    </motion.article>
  )
}

export default function AboutPhilosophy({ philosophy }) {
  const reduce = useReducedMotion()
  return (
    <section className="aph" aria-label="Our philosophy">
      <div className="aph-grid-bg" aria-hidden="true" />
      <div className="frame aph-cards">
        {philosophy.slice(0, 2).map((ph, i) => (
          <Card key={ph.title} ph={ph} i={i} reduce={reduce} />
        ))}
      </div>
    </section>
  )
}
