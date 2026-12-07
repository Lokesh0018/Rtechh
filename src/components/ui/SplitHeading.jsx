import { m as motion, useInView, useReducedMotion } from 'framer-motion'
import { Fragment, useRef } from 'react'
import { EASE } from './Reveal.jsx'

/* Heading whose words rise out of masks one after another.
   The trigger watches the whole heading (a word hidden inside its mask can never
   register as "in view" itself). `inView` = animate on scroll, otherwise on mount. */
export default function SplitHeading({ text, as = 'h2', className = '', delay = 0, inView = true, accentLast = 0, breakAfter = -1 }) {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -8% 0px' })
  const show = !inView || seen
  const Tag = as
  const words = text.split(' ')
  return (
    <Tag ref={ref} className={`split ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-mask" aria-hidden="true">
            <motion.span
              className={`split-word ${accentLast && i >= words.length - accentLast ? 'is-accent' : ''}`}
              initial={reduce ? false : { y: '110%' }}
              animate={show ? { y: '0%' } : undefined}
              transition={{ duration: 0.85, ease: EASE, delay: delay + i * 0.055 }}
            >
              {w}
            </motion.span>
          </span>
          {i === breakAfter ? <br /> : i < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  )
}
