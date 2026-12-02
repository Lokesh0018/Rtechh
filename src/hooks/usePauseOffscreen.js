import { useEffect } from 'react'

/* Pauses a section's never-ending CSS animations while it is off screen.

   Puts `data-offscreen` on the element whenever it is out of view (with a small
   margin, so animations are already running again as it scrolls back in); a global
   rule in styles/base.css pauses every animation inside such an element. No React
   re-render is involved — the attribute is set directly. */
export default function usePauseOffscreen(ref, margin = '120px 0px') {
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.removeAttribute('data-offscreen')
        else el.setAttribute('data-offscreen', '')
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      el.removeAttribute('data-offscreen')
    }
  }, [ref, margin])
}
