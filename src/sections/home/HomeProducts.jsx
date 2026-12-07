import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion'
import { Check, ChevronRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { EASE } from '../../components/ui/Reveal.jsx'
import { PRODUCTS } from '../../data/home.js'
import './HomeProducts.css'
import Img, { rsp } from '../../components/ui/Img.jsx'

/* Ferro alloy products (home): centred heading; on the left a list of the five alloys
   on a small timeline, on the right one card for the chosen alloy (symbol, name, line,
   elements, a real site photo). While the section is on screen
   the card moves on to the next alloy by itself every few seconds (asked for); a
   click picks an alloy and it carries on from there. */

const STEP = 2000 // ms each alloy stays before the next one (asked: every 2 seconds)

/* "HC FeCr" → "FeCr" (the grade is spelled out in each card's text). */
const symbolOf = (name) => (name.startsWith('HC ') ? name.slice(3) : name)

const ELEMENT = { Fe: 'Iron', Cr: 'Chromium', Mn: 'Manganese', Si: 'Silicon', C: 'Carbon' }
const MAKEUP = {
  FeCr: ['Fe', 'Cr'],
  FeMn: ['Fe', 'Mn'],
  SiMn: ['Si', 'Mn'],
  FeSi: ['Fe', 'Si'],
  'Pig Iron': ['Fe', 'C'],
}

const up = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.7, ease: EASE, delay },
})

export default function HomeProducts() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [held, setHeld] = useState(false)
  const tabs = useRef([])
  const section = useRef(null)
  const listRef = useRef(null)
  const onScreen = useInView(section, { amount: 0.35 })
  const items = PRODUCTS.items
  const n = items.length
  const item = items[active]
  const symbol = symbolOf(item.name)
  // "Ferro Alloy Products & SAF" → "Ferro Alloy Products" + blue "& SAF"
  const [first, last] = PRODUCTS.heading.split(' & ')

  const go = (i, focus = false) => {
    const k = (i + n) % n
    setActive(k)
    if (focus) tabs.current[k]?.focus()
  }
  const onKey = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (step) {
      e.preventDefault()
      go(active + step, true)
    } else if (e.key === 'Home' || e.key === 'End') {
      e.preventDefault()
      go(e.key === 'Home' ? 0 : n - 1, true)
    }
  }
  const fade = reduce ? { duration: 0 } : { duration: 0.35, ease: EASE }

  // the next alloy, by itself (restarts after every change, so a click gets a full turn)
  useEffect(() => {
    if (reduce || !onScreen || held) return
    const t = setTimeout(() => setActive((a) => (a + 1) % n), STEP)
    return () => clearTimeout(t)
  }, [active, onScreen, held, reduce, n])

  // phones: the alloys are a sideways row of chips; keep the chosen one in view
  // (scrolls the row only, never the page)
  useEffect(() => {
    const list = listRef.current
    const tab = tabs.current[active]
    if (!list || !tab || list.scrollWidth <= list.clientWidth + 1) return
    list.scrollTo({ left: Math.max(0, tab.offsetLeft - 16), behavior: reduce ? 'auto' : 'smooth' })
  }, [active, reduce])

  // keyboard users get time to read: it waits while a tab has keyboard focus
  // (a mouse click focuses the tab too, but without :focus-visible, so it keeps going)
  const hold = {
    onFocus: (e) => setHeld(e.target.matches(':focus-visible')),
    onBlur: (e) => !e.currentTarget.contains(e.relatedTarget) && setHeld(false),
  }

  return (
    <section ref={section} className="pdx" id="products" aria-labelledby="products-h">
      <div className="frame">
        <div className="pdx-head">
          <motion.p className="pdx-label" {...up(reduce)}>
            {PRODUCTS.label}
          </motion.p>
          <motion.h2 id="products-h" className="pdx-title" {...up(reduce, 0.05)}>
            {first} <span>&amp; {last}</span>
          </motion.h2>
          <motion.p className="pdx-intro" {...up(reduce, 0.1)}>
            {PRODUCTS.intro}
          </motion.p>
        </div>

        <motion.div className="pdx-body" {...up(reduce, 0.12)} {...hold}>
          {/* the alloys, on a timeline */}
          <div ref={listRef} className="pdx-list" role="tablist" aria-label="Ferro alloy products" aria-orientation="vertical" style={{ '--pdx-fill': active / (n - 1) }}>
            <span className="pdx-rail" aria-hidden="true">
              <span className="pdx-rail-fill" />
            </span>
            {items.map((it, i) => {
              const on = i === active
              return (
                <button
                  key={it.name}
                  ref={(el) => (tabs.current[i] = el)}
                  type="button"
                  role="tab"
                  id={`pdx-tab-${i}`}
                  aria-selected={on}
                  aria-controls="pdx-panel"
                  tabIndex={on ? 0 : -1}
                  className={`pdx-tab${on ? ' is-on' : ''}${i < active ? ' is-past' : ''}`}
                  onClick={() => go(i)}
                  onKeyDown={onKey}
                >
                  <span className="pdx-dot" aria-hidden="true" />
                  <span className="pdx-tab-card">
                    <Img className="pdx-thumb" src={it.image} alt="" loading="lazy" sizes="120px" style={{ objectPosition: it.focus }} />
                    <span className="pdx-tab-text">
                      <span className="pdx-tab-sym">{symbolOf(it.name)}</span>
                      <span className="pdx-tab-full">{it.full}</span>
                    </span>
                    <ChevronRight className="pdx-tab-arrow" size={20} aria-hidden="true" />
                  </span>
                </button>
              )
            })}
          </div>

          {/* the chosen alloy */}
          <div className="pdx-card" id="pdx-panel" role="tabpanel" aria-labelledby={`pdx-tab-${active}`}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={item.name}
                className="pdx-info"
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -6 }}
                transition={fade}
              >
                <p className="pdx-card-label">{PRODUCTS.cardLabel}</p>
                <h3 className="pdx-symbol">{symbol}</h3>
                <p className="pdx-full">{item.full}</p>
                <p className="pdx-text">{item.text}</p>
                {item.points && (
                  <ul className="pdx-points">
                    {item.points.map((pt) => (
                      <li key={pt}>
                        <Check size={15} strokeWidth={2.6} aria-hidden="true" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="pdx-makeup">
                  {(MAKEUP[symbol] || []).map((el) => (
                    <span key={el}>
                      <strong>{el}</strong> {ELEMENT[el]}
                    </span>
                  ))}
                </p>
              </motion.div>
            </AnimatePresence>

            <figure className="pdx-photo">
              <AnimatePresence initial={false}>
                <motion.img
                  key={item.image}
                  {...rsp(item.image, '(max-width: 899px) 100vw, 45vw')}
                  alt={item.alt}
                  style={{ objectPosition: item.focus }}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={fade}
                />
              </AnimatePresence>
            </figure>
          </div>
        </motion.div>

        {/* (the previous / next arrows and the dots under the card were removed on
            request; the alloys on the left and the moving-on by itself remain) */}
      </div>
    </section>
  )
}
