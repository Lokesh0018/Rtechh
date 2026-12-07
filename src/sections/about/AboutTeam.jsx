import { m as motion, useInView, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EASE, Label } from '../../components/ui/Reveal.jsx'
import './AboutTeam.css'

/* About — leadership & organisational structure.
   Side by side: the founder on a dark card with orange touches (initials badge, role,
   name, one sentence, qualifications as tags), and the four engineering disciplines
   as soft grey cards two by two, one turning orange by itself every few seconds.
   Below, the departments as one row of
   soft grey cards that slides slowly to the left by itself in a loop (each card just
   the words: name, what the department does, head and members). It stops while
   pointed at. The card passing the middle of the row turns orange by itself; while
   the row is pointed at, the card under the pointer is the orange one.
   The last card, an invitation to work with the team, is solid R TECHH blue.
   Phones: the same sliding row as on desktop (asked for).
   Data only from TEAM / ABOUT_PAGE. */

const initials = (name) =>
  name
    .split(',')[0]
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

// one department card, just the words: the department, one line on what it does, its
// head and the member names, from the top of the card. `copy` marks the repeat that
// only makes the sliding loop join up
function Dept({ d, copy }) {
  return (
    <li className="atm-dcard" aria-hidden={copy || undefined}>
      <div className="atm-dcard-body">
        <h3 className="atm-dcard-name">{d.name}</h3>
        {d.role && <p className="atm-dcard-role">{d.role}</p>}
        <p className="atm-dcard-head">{d.head}</p>
        <p className="atm-dcard-team">{d.team.join(', ')}</p>
      </div>
    </li>
  )
}

// the closing card: an invitation to work with the team
function Cta({ copy }) {
  return (
    <li className="atm-dcard atm-dcard-cta" aria-hidden={copy || undefined}>
      <Link to="/contact" className="atm-cta-link" tabIndex={copy ? -1 : undefined}>
        <span className="atm-dcard-body">
          <span className="atm-dcard-name">Work with our team</span>
          <span className="atm-dcard-team">Discuss your furnace or plant project</span>
        </span>
        <span className="atm-cta-go">
          Contact <ArrowRight size={15} aria-hidden="true" />
        </span>
      </Link>
    </li>
  )
}

export default function AboutTeam({ leadership, team }) {
  const reduce = useReducedMotion()
  const orgRef = useRef(null)
  const inView = useInView(orgRef, { once: true, margin: '0px 0px -15% 0px' })
  const on = reduce || inView
  const lead = team.leadership
  // the founder card: the first sentence of the bio, and the qualifications as tags
  const bio = lead.bio || `${lead.credentials}. ${lead.experience}`
  const intro = bio.split(/(?<=[a-z]{2}\.)\s+(?=[A-Z])/)[0] // not at "T. Ramesh"
  const creds = lead.credentials.split(/,\s+(?=[A-Z])/)

  // the discipline lit orange: moves on by itself every few seconds; -1 while the
  // grid is pointed at (then the card under the pointer is the orange one)
  const [litDisc, setLitDisc] = useState(0)
  const nDisc = leadership.pillars.length
  useEffect(() => {
    if (reduce || litDisc < 0) return
    const t = setTimeout(() => setLitDisc((i) => (i + 1) % nDisc), 1600)
    return () => clearTimeout(t)
  }, [litDisc, nDisc, reduce])

  // the department card passing the middle of the row turns orange by itself (a
  // data-lit mark, which React leaves alone); while the row is pointed at, only the
  // card under the pointer is orange
  const rowRef = useRef(null)
  useEffect(() => {
    const row = rowRef.current
    if (!row) return
    let lit = null
    const fine = window.matchMedia('(hover: hover)')
    const set = (c) => {
      if (c === lit) return
      if (lit) delete lit.dataset.lit
      if (c) c.dataset.lit = ''
      lit = c
    }
    const tick = () => {
      if (row.matches(':focus-within') || (fine.matches && row.matches(':hover'))) return set(null)
      const R = row.getBoundingClientRect()
      if (R.bottom < 0 || R.top > window.innerHeight) return
      const mid = R.left + R.width / 2
      let best = null
      let gap = Infinity
      row.querySelectorAll('.atm-dcard').forEach((c) => {
        const r = c.getBoundingClientRect()
        const d = Math.abs(r.left + r.width / 2 - mid)
        if (d < gap) {
          gap = d
          best = c
        }
      })
      set(best)
    }
    tick()
    const t = setInterval(tick, 150)
    row.addEventListener('pointerenter', tick)
    row.addEventListener('pointerleave', tick)
    return () => {
      clearInterval(t)
      row.removeEventListener('pointerenter', tick)
      row.removeEventListener('pointerleave', tick)
    }
  }, [])

  return (
    <section className="atm" aria-labelledby="atm-h">
      <div className="atm-bg" aria-hidden="true">
        <span className="atm-glow" />
      </div>
      <div className="frame">
        <Label>{leadership.label}</Label>

        {/* founder on the left, the four engineering disciplines on the right */}
        <div ref={orgRef} className={`atm-lead ${on ? 'is-in' : ''}`}>
          {/* founder: a dark card with orange touches. Round initials badge, role
              and name, one sentence about him, and his qualifications as small tags */}
          <article className="atm-founder">
            <div className="atm-founder-top">
              <span className="atm-avatar" aria-hidden="true">
                {initials(lead.founder)}
              </span>
              <div>
                <p className="atm-role">{lead.title}</p>
                <h3 className="atm-name">{lead.founder}</h3>
              </div>
            </div>
            <p className="atm-bio">{intro}</p>
            <ul className="atm-creds" aria-label="Qualifications">
              {creds.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </article>

          {/* the four disciplines: the same soft grey cards as the departments, two by
              two. One turns orange by itself every few seconds; pointed at, that one */}
          <div className="atm-disc">
            <h2 id="atm-h" className="atm-disc-h">
              {leadership.title}
            </h2>
            <ul className="atm-disc-grid" onMouseEnter={() => setLitDisc(-1)} onMouseLeave={() => setLitDisc(0)}>
              {leadership.pillars.map((p, i) => (
                <li key={p.name} className="atm-dcard atm-disc-card" data-lit={i === litDisc ? '' : undefined}>
                  <div className="atm-dcard-body">
                    <h3 className="atm-dcard-name">{p.name}</h3>
                    <p className="atm-dcard-role">{p.text}</p>
                    <p className="atm-dcard-head">Lead: {p.lead}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* ------------------------------------------------- department roster */}
        {/* a centred heading over plain boxes, the same look as the disciplines above */}
        <motion.h2
          className="atm-team-h"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          Our Departments
        </motion.h2>
        <p className="atm-team-sub">{team.departments.length} teams</p>
        {/* one row of soft grey cards sliding slowly to the left without end (the set is
            repeated once so it joins up); it stops while pointed at, and the card under
            the pointer turns orange. The size of the team sits in the top corner; the
            department, its head and members at the bottom. */}
        <motion.div
          ref={rowRef}
          className="atm-drow"
          initial={reduce ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          <ul className="atm-dtrack" aria-label="Departments">
            {team.departments.map((d) => (
              <Dept key={d.name} d={d} />
            ))}
            <Cta />
            {/* the repeat that joins the sliding loop up */}
            {!reduce && team.departments.map((d) => <Dept key={`copy-${d.name}`} d={d} copy />)}
            {!reduce && <Cta copy />}
          </ul>
        </motion.div>
      </div>
    </section>
  )
}
