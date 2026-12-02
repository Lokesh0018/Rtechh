import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import Lightbox from '../../components/ui/Lightbox.jsx'
import { EASE } from '../../components/ui/Reveal.jsx'
import './Design3D.css'

/* "Our 3D Design Work": R TECHH's own 3D CAD models (renders sent by the client,
   2026-11) as cards on white, all the same size (asked for: no empty space in the
   cards): each model on its light grey CAD ground, its name and one line under it.
   A card opens the model large. Each page shows a number of models that fills its
   rows. Used on the Engineering page and on the Basic & Detailed Design and Furnace
   Engineering pages. */

export const RENDERS = {
  assembly: { src: '/images/design-3d/saf-furnace-assembly.png', title: 'SAF Furnace Assembly', text: 'The complete furnace with its electrode columns, off-gas ducts and auxiliaries.' },
  power: { src: '/images/design-3d/furnace-transformers-busbars.png', title: 'Transformers & Bus Bars', text: 'Furnace transformers and the copper bus bars that carry power to the electrodes.' },
  elevation: { src: '/images/design-3d/furnace-front-elevation.png', title: 'Front Elevation', text: 'The furnace front elevation with its ducts and piping.' },
  electrodes: { src: '/images/design-3d/electrode-columns.png', title: 'Electrode Columns', text: 'The three electrode columns, modelled in full.' },
  roof: { src: '/images/design-3d/furnace-roof-ducts.png', title: 'Furnace Roof & Off-Gas Ducts', text: 'The roof, the charging chutes and the off-gas ducts above the furnace.' },
  top: { src: '/images/design-3d/furnace-top-view.png', title: 'Top View', text: 'The furnace seen from above, with its electrodes and off-gas ducts.' },
  holders: { src: '/images/design-3d/furnace-top-electrode-holders.png', title: 'Electrode Holders', text: 'The top view with the electrode holders and their arms in place.' },
  building: { src: '/images/design-3d/furnace-building-model.png', title: 'Furnace Building Model', text: 'The multi-level furnace building and its steel structure.' },
}

export default function Design3D({ ids, title = 'Our 3D Design Work', text, cols = 4 }) {
  const reduce = useReducedMotion()
  const [box, setBox] = useState(null)
  const items = ids.map((id) => RENDERS[id]).filter(Boolean)
  const lightbox = items.map((r) => ({ src: r.src, alt: r.title, title: r.title, tag: '3D DESIGN', text: r.text }))

  return (
    <section className="d3d" aria-labelledby="d3d-h">
      <div className="frame">
        <div className="d3d-head">
          <p className="d3d-label">3D DESIGN</p>
          <h2 id="d3d-h" className="d3d-title">
            {title}
          </h2>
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
                  <img src={r.src} alt="" loading="lazy" decoding="async" />
                </span>
                <span className="d3d-name">{r.title}</span>
                <span className="d3d-line">{r.text}</span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
      <Lightbox items={lightbox} index={box} onChange={setBox} />
    </section>
  )
}
