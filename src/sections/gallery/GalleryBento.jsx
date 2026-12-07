import { m as motion, useReducedMotion } from 'framer-motion'
import { EASE } from '../../components/ui/Reveal.jsx'
import './GalleryBento.css'
import Img from '../../components/ui/Img.jsx'

/* Gallery page photos, made like the client's example (asked for): on a light
   cream ground, a centred heading and one line, then every photo once (no repeats,
   nothing sliding) as rounded cards in rows that alternate a wide card and a narrow
   one: wide · narrow, then narrow · wide, and so on. Each card has a soft dark fade
   at the bottom with its title and one line in white. A card opens the photo large.
   (The drifting columns with category buttons before this: GalleryPortfolio in
   GallerySections.jsx.) */

// in each run of four: wide, narrow (one row), narrow, wide (the next row)
const isWide = (i) => i % 4 === 0 || i % 4 === 3

export default function GalleryBento({ title, text, items, onOpen }) {
  const reduce = useReducedMotion()
  // every photo once, even if the list names one twice
  const seen = new Set()
  const photos = items.filter((it) => (seen.has(it.src) ? false : seen.add(it.src)))

  return (
    <section id="portfolio" className="gbx" aria-labelledby="gbx-h">
      <div className="gbx-in">
        <div className="gbx-head">
          <h2 id="gbx-h" className="gbx-title">
            {title}
          </h2>
          {text && <p className="gbx-text">{text}</p>}
        </div>

        <ul className="gbx-grid">
          {photos.map((it, i) => (
            <motion.li
              key={it.src}
              className={isWide(i) ? 'is-wide' : undefined}
              // a soft fade up as each card comes into view; then nothing moves
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -6% 0px' }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <button type="button" className="gbx-card" onClick={() => onOpen(items.indexOf(it))} aria-label={`${it.title}: open photo`}>
                {/* `focus` (optional): which part of the photo the card keeps in view */}
                <Img src={it.src} alt="" loading="lazy" decoding="async" style={it.focus ? { objectPosition: it.focus } : undefined} />
                <span className="gbx-shade" aria-hidden="true" />
                <span className="gbx-cap">
                  <span className="gbx-name">{it.title}</span>
                  {it.text && <span className="gbx-line">{it.text}</span>}
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
