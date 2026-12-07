import Lenis from 'lenis'
import { useEffect } from 'react'

let instance = null
export const getLenis = () => instance

/* Smooth wheel scrolling for the whole site (mouse and trackpad). Skipped for
   reduced-motion users and on touch screens. */
export default function useLenis() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // touch screens (phones, tablets) already scroll smoothly on their own: no Lenis
    // there, the page scrolls natively (review P5). Callers of getLenis() fall back to
    // window.scrollTo / scrollIntoView when it returns null.
    if (window.matchMedia('(pointer: coarse)').matches) return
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

    // The frame loop runs only while there is something to animate: it stops after
    // about 20 quiet frames and wakes on wheel, touch, keys, pointer or a scrollTo()
    // call (2026-12-05: before, it ran every frame for as long as the page was open).
    let raf = 0
    let quiet = 0
    const loop = (t) => {
      lenis.raf(t)
      quiet = lenis.isScrolling ? 0 : quiet + 1
      raf = quiet > 20 ? 0 : requestAnimationFrame(loop)
    }
    const wake = () => {
      quiet = 0
      if (!raf) raf = requestAnimationFrame(loop)
    }
    const scrollTo = lenis.scrollTo.bind(lenis)
    lenis.scrollTo = (...args) => {
      scrollTo(...args)
      wake()
    }
    const WAKE = ['wheel', 'touchstart', 'keydown', 'pointerdown']
    WAKE.forEach((e) => window.addEventListener(e, wake, { passive: true, capture: true }))
    wake()
    return () => {
      cancelAnimationFrame(raf)
      WAKE.forEach((e) => window.removeEventListener(e, wake, { capture: true }))
      window.removeEventListener('scroll', onScroll, { capture: true })
      lenis.destroy()
      instance = null
    }
  }, [])
}
