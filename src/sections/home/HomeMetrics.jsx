import { useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import Counter from '../../components/ui/Counter.jsx'
import { METRICS } from '../../data/home.js'
import './HomeMetrics.css'

/* Technical metrics: four rounded cards, big figure over its caption. One card at a
   time is highlighted in soft orange, and the highlight moves on to the next card by
   itself every couple of seconds while the section is on screen (asked for: it used
   to move only when a card was pointed at). Pointing at a card lights it at once;
   after a moment the highlight carries on by itself from there. */
const STEP = 1000 // ms each card stays highlighted (was 2000; asked to move faster)
const POINTED = 3500 // ms a pointed-at card stays before it moves on again

function Figure({ item, play }) {
  if (item.kind === 'range')
    return (
      <>
        <Counter to={item.from} decimals={1} duration={1.1} play={play} repeat />
        <span className="mx-dash">–</span>
        <Counter to={item.to} duration={1.5} play={play} repeat />
        <span className="mx-unit">{item.unit}</span>
      </>
    )
  if (item.kind === 'count')
    return (
      <>
        <Counter to={item.to} duration={1.3} play={play} repeat />
        {item.suffix}
        <span className="mx-unit">{item.unit}</span>
      </>
    )
  return <span className="mx-words">{item.text}</span>
}

export default function HomeMetrics() {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  // not once: the figures count up again on every visit to the section
  const seen = useInView(ref, { margin: '0px 0px -10% 0px' })
  const [active, setActive] = useState(0)
  const [pointed, setPointed] = useState(false)
  const n = METRICS.items.length

  // the highlight moves on to the next card by itself (only while on screen)
  useEffect(() => {
    if (reduce || !seen) return
    const t = setTimeout(
      () => {
        setPointed(false)
        setActive((a) => (a + 1) % n)
      },
      pointed ? POINTED : STEP,
    )
    return () => clearTimeout(t)
  }, [active, pointed, seen, reduce, n])

  const point = (i) => {
    setActive(i)
    setPointed(true)
  }

  return (
    <section id="metrics" className="mx" aria-labelledby="metrics-h">
      <div className="frame">
        <h2 id="metrics-h" className="mx-title">
          {METRICS.heading}
        </h2>
        <dl ref={ref} className="mx-row">
          {METRICS.items.map((item, i) => (
            <div key={item.caption} className={`mx-stat ${i === active ? 'is-on' : ''}`} onMouseEnter={() => point(i)}>
              <dt className="mx-caption">{item.caption}</dt>
              <dd className="mx-figure">
                <Figure item={item} play={seen || reduce} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
