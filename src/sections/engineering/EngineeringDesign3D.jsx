import { m as motion, useReducedMotion } from 'framer-motion'
import { Box, Maximize2 } from 'lucide-react'
import { useState } from 'react'
import Lightbox from '../../components/ui/Lightbox.jsx'
import { EASE } from '../../components/ui/Reveal.jsx'
import './EngineeringDesign3D.css'
import Img from '../../components/ui/Img.jsx'

/* "Our 3D Design Work": R TECHH's own 3D CAD models (renders sent by the client,
   2026-11) as cards on white, all the same size (asked for: no empty space in the
   cards): each model on its light grey CAD ground, its name and one line under it.
   A card opens the model large. Each page shows a number of models that fills its
   rows. Used on the Engineering page and on the Basic & Detailed Design and Furnace
   Engineering pages.
   2026-12-04 (asked for: improve the design): a navy "blueprint" section with a
   faint grid — a pill label, the heading's last word in orange; each model on its
   own light CAD panel inside a frosted navy card, with its number, name and line;
   pointing at a card lifts it, eases the model in, draws an orange → blue line
   along the top and shows an "open" mark. The renders have their grey CAD ground
   removed (transparent WebP), so each model stands on a dark blueprint stage. */

export const RENDERS = {
  assembly: { src: '/images/design-3d/saf-furnace-assembly-4k.webp', title: 'SAF Furnace Assembly', text: 'The complete furnace with its electrode columns, off-gas ducts and auxiliaries.' },
  power: { src: '/images/design-3d/furnace-transformers-busbars-4k.webp', title: 'Transformers & Bus Bars', text: 'Furnace transformers and the copper bus bars that carry power to the electrodes.' },
  elevation: { src: '/images/design-3d/furnace-front-elevation-4k.webp', title: 'Front Elevation', text: 'The furnace front elevation with its ducts and piping.' },
  electrodes: { src: '/images/design-3d/electrode-columns-4k.webp', title: 'Electrode Columns', text: 'The three electrode columns, modelled in full.' },
  roof: { src: '/images/design-3d/furnace-roof-ducts-4k.webp', title: 'Furnace Roof & Off-Gas Ducts', text: 'The roof, the charging chutes and the off-gas ducts above the furnace.' },
  top: { src: '/images/design-3d/furnace-top-view-4k.webp', title: 'Top View', text: 'The furnace seen from above, with its electrodes and off-gas ducts.' },
  holders: { src: '/images/design-3d/furnace-top-electrode-holders-4k.webp', title: 'Electrode Holders', text: 'The top view with the electrode holders and their arms in place.' },
  building: { src: '/images/design-3d/furnace-building-model-4k.webp', title: 'Furnace Building Model', text: 'The multi-level furnace building and its steel structure.' },
}

export default function EngineeringDesign3D({ ids, title = 'Our 3D Design Work', text, cols = 4 }) {
  const reduce = useReducedMotion()
  const [box, setBox] = useState(null)
  const items = ids.map((id) => RENDERS[id]).filter(Boolean)
  // the cards show 1200 px copies (-card.webp, about 60–120 KB); the full 4K render
  // loads only when it is opened in the viewer
  const card = (src) => src.replace('-4k.webp', '-card.webp')
  const lightbox = items.map((r) => ({ src: r.src, thumb: card(r.src), alt: r.title, title: r.title, tag: '3D DESIGN', text: r.text }))
  // "Our 3D Design Work" → "Our 3D Design" + "Work" (in orange)
  const words = title.split(' ')
  const last = words.pop()

  return (
    <section className="d3d" aria-labelledby="d3d-h">
      <div className="d3d-grid-bg" aria-hidden="true" />
      <div className="frame">
        <div className="d3d-head">
          <div>
            <p className="d3d-label">
              <Box size={15} aria-hidden="true" />
              3D design
            </p>
            <h2 id="d3d-h" className="d3d-title">
              {words.join(' ')} <span>{last}</span>
            </h2>
          </div>
          {text && <p className="d3d-text">{text}</p>}
        </div>
        <ul className="d3d-grid" style={{ '--cols': cols }}>
          {items.map((r, i) => (
            <motion.li
              key={r.src}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -6% 0px' }}
              transition={{ duration: 0.6, ease: EASE, delay: (i % cols) * 0.06 }}
            >
              <button type="button" className="d3d-card" onClick={() => setBox(i)} aria-label={`${r.title}: open the model large`}>
                <span className="d3d-pic">
                  <Img src={card(r.src)} alt="" loading="lazy" decoding="async" />
                  <span className="d3d-n" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="d3d-open" aria-hidden="true">
                    <Maximize2 size={16} />
                  </span>
                </span>
                <span className="d3d-body">
                  <span className="d3d-name">{r.title}</span>
                  <span className="d3d-line">{r.text}</span>
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
      <Lightbox items={lightbox} index={box} onChange={setBox} variant="model" label="3D model" />
    </section>
  )
}
