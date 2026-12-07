import { m as motion, useReducedMotion } from 'framer-motion'
import { rsp } from './Img.jsx'

export const EASE = [0.16, 1, 0.3, 1]

/* Fades and rises once as it scrolls into view. */
export function Reveal({ as = 'div', delay = 0, y = 28, className, children, ...rest }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/* Image that is unmasked by a wipe and settles from a slight zoom. */
export function RevealImage({ src, alt, className = '', delay = 0, from = 'bottom', loading = 'lazy' }) {
  const reduce = useReducedMotion()
  const hidden = from === 'left' ? 'inset(0% 100% 0% 0%)' : 'inset(100% 0% 0% 0%)'
  return (
    <motion.div
      className={`reveal-image ${className}`}
      initial={reduce ? false : { clipPath: hidden }}
      whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.2, ease: EASE, delay }}
    >
      <motion.img
        {...rsp(src, '(max-width: 899px) 100vw, 50vw')}
        alt={alt}
        loading={loading}
        initial={reduce ? false : { scale: 1.16 }}
        whileInView={{ scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, ease: EASE, delay }}
      />
    </motion.div>
  )
}

/* Small uppercase section label, as used above every heading on the source page. */
export function Label({ children, className = '' }) {
  return (
    <Reveal as="p" className={`label ${className}`} y={14}>
      <span className="label-tick" aria-hidden="true" />
      {children}
    </Reveal>
  )
}
