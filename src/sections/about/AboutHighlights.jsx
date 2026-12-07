import { m as motion, useReducedMotion } from 'framer-motion'
import { Gauge, Globe2, Route, ShieldCheck, Sparkles } from 'lucide-react'
import { useId } from 'react'
import Counter from '../../components/ui/Counter.jsx'
import { EASE } from '../../components/ui/Reveal.jsx'
import './AboutHighlights.css'
import Img from '../../components/ui/Img.jsx'

/* About — Key highlights (2026-12-03, redesigned): four cards on a light ground,
   each with a blue icon tile, a big figure (the MVA range and the country count
   count up) and its caption; the countries card shows the eight flags. Under them
   a strip of chips: the products and the electrode-assembly fabrication from the
   same highlight lines. Every word comes from ABOUT_PAGE.highlights. */

// flag file per country name (public/images/flags)
const FLAG = { India: 'in', Oman: 'om', Zambia: 'zm', Dubai: 'ae', Bhutan: 'bt', Georgia: 'ge', Bangladesh: 'bd', Egypt: 'eg' }
const COUNT = { duration: 1.4, repeat: true, margin: '0px 0px -8% 0px' }

const titleCase = (t) => t.toLowerCase().replace(/(^|\s)\w/g, (c) => c.toUpperCase())
const decimals = (s) => (s.split('.')[1] || '').length

export default function AboutHighlights({ highlights }) {
  const reduce = useReducedMotion()
  const uid = useId()
  const items = highlights.items

  const range = /([\d.]+)\s*MVA\s*to\s*([\d.]+)\s*MVA/i.exec(items[0] || '')
  const products = (items[1] || '').replace(/^Products:\s*/i, '').split(/,\s*/).filter(Boolean)
  const places = (items[5] || '')
    .replace(/^Project experience across\s*/i, '')
    .replace(/,?\s*and\s+/i, ', ')
    .split(/,\s*/)
    .filter(Boolean)
  const after = (s = '', lead) => {
    const t = s.startsWith(lead) ? s.slice(lead.length).trim() : s
    return t.charAt(0).toUpperCase() + t.slice(1)
  }

  const cards = [
    {
      key: 'range',
      Icon: Gauge,
      caption: 'SAF design experience range',
      figure: range ? (
        <>
          <Counter to={Number(range[1])} decimals={decimals(range[1])} {...COUNT} />
          <span className="ahl-dash">–</span>
          <Counter to={Number(range[2])} decimals={decimals(range[2])} {...COUNT} />
          <span className="ahl-unit">MVA</span>
        </>
      ) : (
        items[0]
      ),
    },
    { key: 'execution', Icon: Route, caption: after(items[2], 'Concept to Commissioning'), figure: 'Concept → Comm.' },
    { key: 'quality', Icon: ShieldCheck, caption: after(items[3], 'Micro-level'), figure: 'Micro-level' },
    {
      key: 'places',
      Icon: Globe2,
      caption: places.join(', '),
      figure: (
        <>
          <Counter to={places.length} {...COUNT} />
          <span className="ahl-unit">Countries</span>
        </>
      ),
      flags: places,
    },
  ]

  const rise = (delay) =>
    reduce
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: '0px 0px -10% 0px' },
          transition: { duration: 0.6, ease: EASE, delay },
        }

  return (
    <section className="ahl" aria-labelledby={`${uid}-h`}>
      <div className="frame">
        <motion.div className="ahl-head" {...rise(0)}>
          <p className="ahl-label">
            <span className="ahl-label-dot" aria-hidden="true" />
            {titleCase(highlights.label).replace('Saf', 'SAF')}
          </p>
          {/* "KEY HIGHLIGHTS" → "Key Highlights", the last word in blue */}
          <h2 id={`${uid}-h`} className="ahl-title">
            {titleCase(highlights.title).split(' ').slice(0, -1).join(' ')}{' '}
            <span>{titleCase(highlights.title).split(' ').slice(-1)}</span>
          </h2>
        </motion.div>

        <dl className="ahl-grid">
          {cards.map(({ key, Icon, caption, figure, flags }, i) => (
            <motion.div key={key} className={`ahl-card is-${key}`} {...rise(0.06 + i * 0.07)}>
              <span className="ahl-ico" aria-hidden="true">
                <Icon size={20} />
              </span>
              <dd className="ahl-figure">{figure}</dd>
              <dt className="ahl-caption">{caption}</dt>
              {flags && (
                <span className="ahl-flags" aria-hidden="true">
                  {flags.map((p) =>
                    FLAG[p] ? <Img key={p} src={`/images/flags/${FLAG[p]}.svg`} alt="" title={p} loading="lazy" /> : null,
                  )}
                </span>
              )}
            </motion.div>
          ))}
        </dl>

        <motion.div className="ahl-strip" {...rise(0.3)}>
          <span className="ahl-strip-label">
            <Sparkles size={15} aria-hidden="true" />
            Products &amp; expertise
          </span>
          <ul className="ahl-chips">
            {products.map((p) => (
              <li key={p}>{p}</li>
            ))}
            {items[4] && <li className="is-alt">{items[4]}</li>}
          </ul>
        </motion.div>
      </div>
    </section>
  )
}
