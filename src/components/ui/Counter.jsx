import { animate, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef } from 'react'

/* Counts up to `to` the first time it is seen. The final value is in the markup
   from the start, so it is correct without JavaScript and for screen readers.
   Optional `play`: when given, counting waits until it becomes true (the number
   shows its starting value meanwhile), so a section can choreograph the timing.
   Optional `grouping`: thousands separators (30,000).
   Optional `repeat`: count again every time it comes back into view (it resets to
   its starting value while off screen).
   Optional `margin`: how far inside the screen it must be before it counts.
   Optional `delay`: wait before the first count only (repeats start at once).
   Optional `ease`: the counting curve. */
export default function Counter({
  from = 0,
  to,
  decimals = 0,
  duration = 1.8,
  play,
  grouping = false,
  repeat = false,
  margin = '0px 0px -15% 0px',
  delay = 0,
  ease = [0.16, 1, 0.3, 1],
}) {
  const ref = useRef(null)
  const counted = useRef(false)
  const inView = useInView(ref, { once: !repeat, margin })
  const reduce = useReducedMotion()
  const waiting = play !== undefined
  const fmt = (v) =>
    grouping
      ? Number(v.toFixed(decimals)).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
      : v.toFixed(decimals)

  // show the starting value before the first paint while waiting for the cue
  useLayoutEffect(() => {
    if (waiting && !reduce && ref.current) ref.current.textContent = fmt(from)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (reduce || !ref.current) return
    if (!inView) {
      // off screen: wind back so the next visit counts up again
      if (repeat) ref.current.textContent = fmt(from)
      return
    }
    if (waiting && !play) return
    const node = ref.current
    const wait = counted.current ? 0 : delay
    counted.current = true
    if (wait) node.textContent = fmt(from)
    const controls = animate(from, to, {
      duration,
      delay: wait,
      ease,
      onUpdate: (v) => {
        node.textContent = fmt(v)
      },
    })
    return () => controls.stop()
  }, [inView, reduce, from, to, decimals, duration, waiting, play, repeat, delay]) // eslint-disable-line react-hooks/exhaustive-deps

  return <span ref={ref}>{fmt(to)}</span>
}
