import { m as motion, useReducedMotion } from 'framer-motion'
import { EASE } from '../../components/ui/Reveal.jsx'
import './EngineeringPillars.css'
import Img from '../../components/ui/Img.jsx'

const rise = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.6, ease: EASE, delay },
})

/* Engineering page, the six disciplines (2026-12-04, restyled like the Projects and
   Key Highlights sections): a pill label and the heading with its last word in
   blue, the line beside it; then white rounded cards in a grid — the site photo with
   the discipline's number, the area in blue, the title, the short text and its
   tags as small chips. Pointing at a card lifts it, eases the photo in and draws an
   orange → blue line along its top. Phones: two a row, photo, number, area and
   title only (no long text on mobile, as asked before). */
const titleCase = (t) =>
  t
    .toLowerCase()
    .replace(/(^|\s)\w/g, (c) => c.toUpperCase())
export function EngineeringPillars({ pillars }) {
  const reduce = useReducedMotion()
  const words = pillars.title.split(' ')
  const head = words.slice(0, -1).join(' ')
  const tail = words.slice(-1).join(' ')
  return (
    <section id="eng-capabilities" className="egp">
      <div className="frame">
        <div className="egp-head">
          <div>
            <motion.p className="egp-label" {...rise(reduce)}>
              <span aria-hidden="true" />
              {titleCase(pillars.label)}
            </motion.p>
            <motion.h2 className="egp-heading" {...rise(reduce, 0.05)}>
              {head} <span>{tail}</span>
            </motion.h2>
          </div>
          <motion.p className="egp-sub" {...rise(reduce, 0.1)}>
            {pillars.text}
          </motion.p>
        </div>

        <ul className="egp-grid">
          {pillars.items.map((it, i) => (
            <motion.li key={it.title} className="egp-card" {...rise(reduce, (i % 3) * 0.06)}>
              <figure className="egp-photo">
                <Img src={it.image} alt={it.alt} loading="lazy" />
                {it.n && <span className="egp-n">{it.n}</span>}
              </figure>
              <div className="egp-body">
                <p className="egp-area">{titleCase(it.area)}</p>
                <h3 className="egp-title">{it.title}</h3>
                <p className="egp-text">{it.text}</p>
                {it.tags && (
                  <ul className="egp-tags" aria-label="Standards and products">
                    {it.tags.split(/\s*•\s*/).map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                )}
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
