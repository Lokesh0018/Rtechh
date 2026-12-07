import { useEffect, useRef } from 'react'
import { BITS, GRID } from '../../data/footprintGrid.js'

/* The dotted map of the Global page's "Where we work" card, drawn on a canvas so each
   dot can move (2026-12-05, asked for: the dots respond to the cursor, with a
   ripple). The dots come from data/footprintGrid.js (map units: 362 × 222).
   - near the cursor the dots are pushed aside and light up, then spring back;
   - moving the cursor leaves small ripples, a click or tap sends out a large one;
   - a slow ripple runs out from the head office every few seconds, and one from a
     country when it is chosen (`pick`, changing `pickKey`).
   A ripple pushes the dots outwards and lights them as it passes. The drawing stops
   while the map is off screen or everything is at rest; with reduced motion the
   dots are drawn once and do not move. */
const MAP_W = 362
const HOME_EVERY = 6000 // ms between head-office ripples
// colours: the dots at rest and fully lit
const REST = [156, 190, 219]
const LIT = [127, 214, 255]
const LEVELS = 6 // brightness steps drawn as separate paths

// the dots' places in map units, unpacked once from the bit grid
let cache = null
function loadDots() {
  if (!cache) {
    const bin = atob(BITS)
    const out = []
    for (let k = 0; k < GRID.cols * GRID.rows; k++) {
      if (bin.charCodeAt(k >> 3) & (1 << (k & 7))) out.push(GRID.x0 + (k % GRID.cols) * GRID.step, GRID.y0 + Math.floor(k / GRID.cols) * GRID.step)
    }
    cache = new Float32Array(out)
  }
  return cache
}

export default function GlobalFootprintDots({ home, pick, pickKey, reduce }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const api = useRef(null)
  // the head office point for the timed ripples (kept in a ref so the timer sees it)
  const homeRef = useRef(home)
  homeRef.current = home

  useEffect(() => {
    let alive = true
    const box = wrap.current
    const host = box.parentElement // the map: pins and routes lie over the canvas
    const cv = canvas.current
    const ctx = cv.getContext('2d')
    let base = null // [x0, y0, x1, y1, …] in map units
    let off, vel, glow // per dot: offset (px), velocity (px/s), light 0–1
    let W = 0
    let H = 0
    let s = 1 // px per map unit
    let dpr = 1
    let raf = 0
    let last = 0
    let visible = false
    let homeTimer = 0
    const ripples = [] // { x, y (px), t0, speed, reach, push, band }
    const cursor = { x: 0, y: 0, on: false, lastX: -999, lastY: -999, lastT: 0 }

    const size = () => {
      const r = box.getBoundingClientRect()
      W = r.width
      H = r.height
      s = W / MAP_W
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      if (base) paintRest()
      draw()
      wake()
    }

    // the map at rest is drawn once (rest) and copied each frame; only the dots that
    // are moved or lit are rubbed out of it and drawn again (a few hundred at most)
    const rest = document.createElement('canvas')
    const rctx = rest.getContext('2d')
    const colour = (k) => {
      const c = REST.map((v, i) => Math.round(v + (LIT[i] - v) * k))
      return `rgba(${c[0]},${c[1]},${c[2]},${0.82 + 0.18 * k})`
    }
    const paintRest = () => {
      rest.width = cv.width
      rest.height = cv.height
      rctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      rctx.fillStyle = colour(0)
      rctx.beginPath()
      const r = Math.max(0.84 * s, 0.9)
      for (let i = 0; i < base.length; i += 2) {
        const x = base[i] * s
        const y = base[i + 1] * s
        rctx.moveTo(x + r, y)
        rctx.arc(x, y, r, 0, Math.PI * 2)
      }
      rctx.fill()
    }
    let busy = [] // the dots moved or lit in this frame

    const draw = () => {
      if (!base) return
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, cv.width, cv.height)
      ctx.drawImage(rest, 0, 0)
      if (!busy.length) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const rad = Math.max(0.84 * s, 0.9)
      // rub the busy dots out of their places at rest
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      const e = rad + 0.9
      for (const i of busy) ctx.rect(base[i * 2] * s - e, base[i * 2 + 1] * s - e, e * 2, e * 2)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      // and draw them where they are now, brighter as they are lit
      for (let lv = 0; lv < LEVELS; lv++) {
        const k = lv / (LEVELS - 1)
        const r = rad * (1 + 0.55 * k)
        ctx.fillStyle = colour(k)
        ctx.beginPath()
        let any = false
        for (const i of busy) {
          if (Math.min(LEVELS - 1, Math.round(glow[i] * (LEVELS - 1))) !== lv) continue
          const x = base[i * 2] * s + off[i * 2]
          const y = base[i * 2 + 1] * s + off[i * 2 + 1]
          ctx.moveTo(x + r, y)
          ctx.arc(x, y, r, 0, Math.PI * 2)
          any = true
        }
        if (any) ctx.fill()
      }
    }

    const step = (now) => {
      raf = 0
      if (!alive || !visible) return
      const dt = Math.min(0.05, (now - (last || now)) / 1000)
      last = now
      const n = base.length / 2
      const R = 70 // cursor reach, px
      let moving = false
      busy = []
      const decay = Math.exp(-dt * 4)
      // each ripple's ring this frame, as squared inner / outer radii
      const rings = ripples.map((rp) => {
        const r = ((now - rp.t0) / 1000) * rp.speed
        const lo = Math.max(0, r - rp.band)
        return { rp, r, lo2: lo * lo, hi2: (r + rp.band) ** 2, fade: Math.max(0, 1 - r / rp.reach) }
      })
      // drop finished ripples
      for (let j = ripples.length - 1; j >= 0; j--) {
        if ((now - ripples[j].t0) / 1000 * ripples[j].speed > ripples[j].reach + ripples[j].band) ripples.splice(j, 1)
      }
      for (let i = 0; i < n; i++) {
        const bx = base[i * 2] * s
        const by = base[i * 2 + 1] * s
        let ox = off[i * 2]
        let oy = off[i * 2 + 1]
        let vx = vel[i * 2]
        let vy = vel[i * 2 + 1]
        let g = glow[i] * decay
        // spring back home, with damping
        vx += (-ox * 90 - vx * 11) * dt
        vy += (-oy * 90 - vy * 11) * dt
        // the cursor pushes dots aside and lights them
        if (cursor.on) {
          const dx = bx + ox - cursor.x
          const dy = by + oy - cursor.y
          const d2 = dx * dx + dy * dy
          if (d2 < R * R && d2 > 0.01) {
            const d = Math.sqrt(d2)
            const f = (1 - d / R) ** 2
            vx += (dx / d) * f * 2600 * dt
            vy += (dy / d) * f * 2600 * dt
            g = Math.max(g, f * 1.1)
          }
        }
        // ripples: a ring that pushes outwards and lights the dots it passes
        for (let j = 0; j < rings.length; j++) {
          const { rp, r, lo2, hi2, fade } = rings[j]
          const dx = bx - rp.x
          const dy = by - rp.y
          const d2 = dx * dx + dy * dy
          if (d2 < lo2 || d2 > hi2 || fade <= 0) continue
          const d = Math.sqrt(d2) || 1
          const f = (1 - Math.abs(d - r) / rp.band) * fade
          vx += (dx / d) * f * rp.push * dt
          vy += (dy / d) * f * rp.push * dt
          if (f > g) g = f
        }
        ox += vx * dt
        oy += vy * dt
        off[i * 2] = ox
        off[i * 2 + 1] = oy
        vel[i * 2] = vx
        vel[i * 2 + 1] = vy
        if (g < 0.04 && Math.abs(ox) + Math.abs(oy) < 0.05 && Math.abs(vx) + Math.abs(vy) < 0.5) {
          // back at rest: settle exactly
          off[i * 2] = 0
          off[i * 2 + 1] = 0
          vel[i * 2] = 0
          vel[i * 2 + 1] = 0
          glow[i] = 0
          continue
        }
        glow[i] = g
        busy.push(i)
        moving = true
      }
      draw()
      if (moving || ripples.length || cursor.on) raf = requestAnimationFrame(step)
      else last = 0
    }

    const wake = () => {
      if (reduce || !base || !visible || raf) return
      raf = requestAnimationFrame(step)
    }
    const ripple = (x, y, big) => {
      if (reduce) return
      ripples.push(
        big
          ? { x, y, t0: performance.now(), speed: 260, reach: Math.max(W, H) * 1.1, push: 900, band: 20 }
          : { x, y, t0: performance.now(), speed: 140, reach: 90, push: 500, band: 14 },
      )
      if (ripples.length > 14) ripples.shift()
      wake()
    }
    api.current = { ripple, toPx: (p) => ({ x: p.x * s, y: p.y * s }) }

    // the cursor (fine pointers) and taps
    const local = (e) => {
      const r = box.getBoundingClientRect()
      return { x: e.clientX - r.left, y: e.clientY - r.top }
    }
    const onMove = (e) => {
      if (e.pointerType === 'touch') return
      const p = local(e)
      cursor.x = p.x
      cursor.y = p.y
      cursor.on = true
      const now = performance.now()
      const moved = Math.hypot(p.x - cursor.lastX, p.y - cursor.lastY)
      if (moved > 34 && now - cursor.lastT > 140) {
        ripple(p.x, p.y, false)
        cursor.lastX = p.x
        cursor.lastY = p.y
        cursor.lastT = now
      }
      wake()
    }
    const onLeave = () => {
      cursor.on = false
      wake()
    }
    const onDown = (e) => {
      if (e.target.closest('button')) return
      const p = local(e)
      ripple(p.x, p.y, true)
    }
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerleave', onLeave)
    host.addEventListener('pointerdown', onDown)

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting
      if (visible) wake()
    })
    io.observe(box)
    const ro = new ResizeObserver(size)
    ro.observe(box)

    {
      const d = loadDots()
      base = d
      const n = d.length / 2
      off = new Float32Array(n * 2)
      vel = new Float32Array(n * 2)
      glow = new Float32Array(n)
      size()
      if (!reduce) {
        const fromHome = () => {
          if (visible && !document.hidden && api.current) {
            const p = api.current.toPx(homeRef.current)
            ripple(p.x, p.y, true)
          }
        }
        fromHome()
        homeTimer = setInterval(fromHome, HOME_EVERY)
      }
    }

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      clearInterval(homeTimer)
      io.disconnect()
      ro.disconnect()
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
      host.removeEventListener('pointerdown', onDown)
      api.current = null
    }
  }, [reduce])

  // a ripple from the chosen country, once the route has reached it
  useEffect(() => {
    if (!pick) return
    const t = setTimeout(() => {
      if (!api.current) return
      const p = api.current.toPx(pick)
      api.current.ripple(p.x, p.y, true)
    }, 900)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickKey])

  return (
    <div ref={wrap} className="gfp-canvas">
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  )
}
