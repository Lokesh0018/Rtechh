import { m as motion, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { EASE } from '../../components/ui/Reveal.jsx'
import { PROJECTS } from '../../data/home.js'
import { PROJECTS as ALL_PROJECTS } from '../../data/projects.js'
import usePauseOffscreen from '../../hooks/usePauseOffscreen.js'
import './HomeProjects.css'
import Img from '../../components/ui/Img.jsx'

/* Featured projects (home): a light section with a centred heading and a row of tall
   photo cards that glides on its own in an endless loop (paused while the pointer is
   on it). Each card carries its capacity on a white badge and the client, alloy and
   location on a dark glass panel, and opens the projects page. With reduced motion
   the row stays still and can be scrolled sideways instead. */

// each card opens its project's own page (/projects/<id>/: a page search engines list),
// found by client and capacity; the projects page when there is no match
const projectLink = (p) => {
  const hit = ALL_PROJECTS.find((x) => x.client === p.client && x.capacity === p.capacity)
  return hit ? `/projects/${hit.id}/` : PROJECTS.link.to
}

function Card({ p, copy }) {
  return (
    <li className="fpx-card" aria-hidden={copy || undefined}>
      <Link
        to={projectLink(p)}
        className="fpx-link"
        tabIndex={copy ? -1 : undefined}
      >
        {/* the photo fills the same frame on every card, centred on its subject */}
        <span className="fpx-photo">
          <Img src={p.image} alt="" loading="lazy" style={{ objectPosition: p.focus || '50% 50%' }} />
        </span>
        {/* (the status name — ongoing / commissioned — was taken off the cards on request) */}
        <span className="fpx-panel">
          <span className="fpx-badge">{p.capacity}</span>
          <span className="fpx-name">{p.client.replace(/^M\/s\s+/, '')}</span>
          <span className="fpx-meta">
            {p.alloy} · {p.location}
          </span>
        </span>
      </Link>
    </li>
  )
}

export default function HomeProjects() {
  const rootRef = useRef(null)
  usePauseOffscreen(rootRef) // the endless photo strip rests while off screen
  const reduce = useReducedMotion()

  // "FEATURED PROJECT EXPERIENCE" → "FEATURED PROJECT" + underlined blue "EXPERIENCE"
  const words = PROJECTS.heading.split(' ')
  const last = words.pop()

  return (
    <section ref={rootRef} className="fpx" id="projects" aria-labelledby="projects-h">
      <div className="frame fpx-head">
        <motion.p
          className="fpx-pill"
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <span aria-hidden="true" />
          {PROJECTS.label}
        </motion.p>
        <motion.h2
          id="projects-h"
          className="fpx-title"
          initial={reduce ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: EASE, delay: 0.05 }}
        >
          {words.join(' ')} <span>{last}</span>
        </motion.h2>
      </div>

      {/* the list is drawn twice so the loop joins up without a gap */}
      <div className="fpx-marquee">
        <ul className="fpx-row">
          {PROJECTS.items.map((p) => (
            <Card key={p.client} p={p} />
          ))}
          {PROJECTS.items.map((p) => (
            <Card key={`${p.client}-copy`} p={p} copy />
          ))}
        </ul>
      </div>
    </section>
  )
}
