import { useEffect, useRef } from 'react'

/* Gallery header background (2026-12-04, asked for: furnace sparks; 2026-12-05,
   more): glowing embers rising from the foot of the header in three depths — tiny
   dim far ones, the main embers, and a few large soft out-of-focus ones close by —
   swaying, flickering and fading as they climb. Every few seconds a "tap" burst of
   fast sparks shoots up from a point on the foot and arcs out. On desktop the
   sparks near the pointer swirl gently away from it. Drawn on one canvas with
   pre-drawn glow sprites, so it stays light. Stops while the header is off screen
   or the tab is hidden; for reduced motion a few still embers instead. */

const COLORS = ['255,154,60', '255,120,30', '255,190,90', '240,122,26']

function makeSprite(rgb, soft) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  if (soft) {
    // an out-of-focus ember: a soft disc with no hot core
    grad.addColorStop(0, `rgba(${rgb},0.55)`)
    grad.addColorStop(0.55, `rgba(${rgb},0.3)`)
    grad.addColorStop(1, `rgba(${rgb},0)`)
  } else {
    grad.addColorStop(0, 'rgba(255,248,225,1)')
    grad.addColorStop(0.14, 'rgba(255,230,180,1)')
    grad.addColorStop(0.32, `rgba(${rgb},0.75)`)
    grad.addColorStop(1, `rgba(${rgb},0)`)
  }
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return c
}

// the three depths: how many (per 1000px of width), size, speed and brightness
const LAYERS = [
  { per: 26, size: [0.8, 1.6], vy: [10, 22], alpha: 0.45, sway: [4, 10], soft: false }, // far
  { per: 44, size: [1.4, 3.2], vy: [22, 55], alpha: 1, sway: [10, 26], soft: false }, // main
  { per: 4, size: [10, 22], vy: [12, 26], alpha: 0.35, sway: [18, 40], soft: true }, // near, out of focus
]
const rand = (a, b) => a + Math.random() * (b - a)

export default function FurnaceSparks({ watch }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const sharp = COLORS.map((c) => makeSprite(c, false))
    const soft = COLORS.map((c) => makeSprite(c, true))
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(hover: hover)').matches
    let w = 0
    let h = 0
    let parts = []
    let bursts = []
    let raf = 0
    let running = false
    let last = 0
    let nextBurst = 0
    const mouse = { x: -9999, y: -9999, on: false }

    const spawn = (p, L, anywhere) => {
      p.L = L
      p.x = Math.random() * w
      p.y = anywhere ? Math.random() * h : h + rand(0, 60)
      p.size = rand(...L.size)
      p.vy = rand(...L.vy)
      p.vx = 0
      p.sway = rand(...L.sway)
      p.freq = rand(0.5, 1.8)
      p.phase = Math.random() * Math.PI * 2
      p.life = 0
      p.maxLife = L.soft ? rand(9, 15) : rand(5, 12)
      p.sprite = (L.soft ? soft : sharp)[(Math.random() * COLORS.length) | 0]
      p.flick = rand(4, 10)
      p.push = 0
      return p
    }

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const k = Math.max(0.45, w / 1000) * (w < 700 ? 0.8 : 1)
      parts = []
      for (const L of LAYERS) {
        const n = reduce ? Math.round((L.per * k) / 4) : Math.round(L.per * k)
        for (let i = 0; i < n; i++) parts.push(spawn({}, L, true))
      }
      if (reduce) draw(0)
    }

    // a "tap" burst: fast sparks from one point on the foot, arcing out
    const burst = () => {
      const x0 = rand(w * 0.15, w * 0.85)
      const n = w < 700 ? 14 : 24
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + rand(-0.55, 0.55)
        const sp = rand(220, 420)
        bursts.push({
          x: x0 + rand(-8, 8),
          y: h + 4,
          vx: Math.cos(ang) * sp,
          vy: Math.sin(ang) * sp,
          life: 0,
          maxLife: rand(1.2, 2.2),
          size: rand(1.2, 2.6),
          sprite: sharp[(Math.random() * COLORS.length) | 0],
        })
      }
    }

    const draw = (dt) => {
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      // the rising embers, far → near
      for (const p of parts) {
        const L = p.L
        if (dt) {
          p.life += dt
          p.y -= p.vy * dt
          // the pointer pushes nearby sparks aside (a gentle swirl)
          if (mouse.on && !L.soft) {
            const dx = p.x - mouse.x
            const dy = p.y - mouse.y
            const d2 = dx * dx + dy * dy
            if (d2 < 16000) {
              const f = (1 - d2 / 16000) * 260 * dt
              const d = Math.sqrt(d2) || 1
              p.vx += (dx / d) * f + (-dy / d) * f * 0.6
            }
          }
          p.vx *= 1 - Math.min(1, dt * 1.6)
          p.x += p.vx * dt
          if (p.life > p.maxLife || p.y < -30) spawn(p, L, false)
        }
        const t = p.life / p.maxLife
        const fade = Math.min(1, t * 5) * (1 - t) * Math.min(1, (p.y / h) * 1.6 + 0.15)
        const flicker = reduce || L.soft ? 1 : 0.7 + 0.3 * Math.sin(p.life * p.flick + p.phase)
        const x = p.x + (reduce ? 0 : Math.sin(p.life * p.freq + p.phase) * p.sway)
        const s = p.size * (L.soft ? 2.4 : 6)
        const a = Math.max(0, fade * flicker * L.alpha)
        if (!reduce && !L.soft && L.alpha === 1) {
          ctx.globalAlpha = a * 0.32
          ctx.drawImage(p.sprite, x - s * 0.35, p.y + s * 0.25, s * 0.7, s * 0.7)
          ctx.globalAlpha = a * 0.16
          ctx.drawImage(p.sprite, x - s * 0.25, p.y + s * 0.55, s * 0.5, s * 0.5)
        }
        ctx.globalAlpha = a
        ctx.drawImage(p.sprite, x - s / 2, p.y - s / 2, s, s)
      }

      // the tap bursts: fast, slowing and falling back a little, with streaks
      if (dt) {
        for (const b of bursts) {
          b.life += dt
          b.vy += 260 * dt // gravity
          b.vx *= 1 - dt * 0.8
          b.x += b.vx * dt
          b.y += b.vy * dt
        }
        bursts = bursts.filter((b) => b.life < b.maxLife)
      }
      for (const b of bursts) {
        const t = b.life / b.maxLife
        const a = (1 - t) * Math.min(1, b.life * 8)
        const s = b.size * 6
        // a streak along the direction of travel
        for (let k = 3; k >= 1; k--) {
          ctx.globalAlpha = a * (0.12 * (4 - k))
          ctx.drawImage(b.sprite, b.x - b.vx * 0.012 * k - s * 0.3, b.y - b.vy * 0.012 * k - s * 0.3, s * 0.6, s * 0.6)
        }
        ctx.globalAlpha = a
        ctx.drawImage(b.sprite, b.x - s / 2, b.y - s / 2, s, s)
      }

      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
    }

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0)
      last = now
      if (now > nextBurst) {
        burst()
        nextBurst = now + rand(6000, 9000)
      }
      draw(dt)
      raf = requestAnimationFrame(tick)
    }
    const start = () => {
      if (running || reduce || document.hidden) return
      running = true
      last = performance.now()
      if (!nextBurst) nextBurst = last + 1800
      raf = requestAnimationFrame(tick)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const target = watch?.current || canvas
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.02 })
    io.observe(target)
    const onVis = () => (document.hidden ? stop() : start())
    document.addEventListener('visibilitychange', onVis)

    // the pointer (desktop): its position over the canvas
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
      mouse.on = true
    }
    const onLeave = () => {
      mouse.on = false
    }
    if (finePointer && !reduce) {
      target.addEventListener('pointermove', onMove)
      target.addEventListener('pointerleave', onLeave)
    }

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      target.removeEventListener('pointermove', onMove)
      target.removeEventListener('pointerleave', onLeave)
    }
  }, [watch])

  return <canvas ref={ref} className="gsh-sparks-canvas" aria-hidden="true" />
}
