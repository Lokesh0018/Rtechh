import Lenis from 'lenis'
import { useEffect } from 'react'

let instance = null
export const getLenis = () => instance

/* Smooth wheel scrolling for the whole site. Skipped for reduced-motion users. */
export default function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    instance = lenis

    // If something other than Lenis moves the page while Lenis is animating
    // (keyboard, find-in-page, a script), adopt that position instead of
    // dragging the page back on the next frame.
    const onScroll = () => {
      if (lenis.isScrolling === 'smooth' && Math.abs(window.scrollY - lenis.animatedScroll) > 40) {
        lenis.scrollTo(window.scrollY, { immediate: true, force: true })
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })

    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t)
      raf = requestAnimationFrame(loop)
    })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll, { capture: true })
      lenis.destroy()
      instance = null
    }
  }, [])
}
