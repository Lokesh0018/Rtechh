import { useEffect, useId, useRef } from 'react'
import './BrandLogo.css'

/* The R TECHH logo, animated: the gear ring and the blue ring turn behind the furnace,
   the molten bath boils and metal pours from the spout.
   Drawn here directly (2026-12-05): before, it was an iframe of the original animated
   logo file — an 848 KB page per load, its pictures embedded as 1254 px PNGs. The
   artwork is the same three layers, resized to 640 px WebP (public/brand/logo-*.webp,
   about 120 KB together), and the animation below is the original file's script,
   unchanged in its drawing (same coordinates, clip shape, timings and colours). It
   runs only while the logo is on screen and the tab is visible; with reduced motion
   it stays still. (The original file is in the git history: public/brand/rtechh-logo-animated.html.)
   Size it with `width`; the logo keeps its own 875:1040 proportions. */

const S = 1254 // the drawing's own coordinates
const PATH = [
  { x: 661, y: 534, hw: 9 },
  { x: 670, y: 546, hw: 13 },
  { x: 678, y: 560, hw: 15 },
  { x: 684, y: 576, hw: 11 },
  { x: 687, y: 592, hw: 10 },
  { x: 689, y: 608, hw: 10 },
  { x: 691, y: 624, hw: 10 },
  { x: 693, y: 638, hw: 12 },
  { x: 696, y: 648, hw: 18 },
]
const SPOUT = { x: 662, y: 530 }
const POOL = { x: 696, y: 649, rx: 88, ry: 11 }
const BATH = { cx: 600, cy: 451, rx: 104, ry: 12 }
const INTRO_S = 6 // seconds at full frame rate
const CALM_MS = 50 // then a frame every 50 ms (about 20 a second)
const Y0 = PATH[0].y
const Y1 = PATH[PATH.length - 1].y

// angle of a rotor: the integral of a cosine speed ramp (2.6 s spin-up)
function rotationAngle(t, period, dir) {
  const ramp = 2.6
  const e = Math.max(0, t)
  const omega = 360 / period
  const integral = e < ramp ? 0.5 * (e - (ramp / Math.PI) * Math.sin((Math.PI * e) / ramp)) : e - ramp / 2
  return dir * omega * integral
}
function xAt(y) {
  for (let i = 1; i < PATH.length; i++) {
    if (y <= PATH[i].y) {
      const a = PATH[i - 1]
      const b = PATH[i]
      const t = (y - a.y) / (b.y - a.y || 1)
      return { x: a.x + (b.x - a.x) * t, hw: a.hw + (b.hw - a.hw) * t }
    }
  }
  const l = PATH[PATH.length - 1]
  return { x: l.x, hw: l.hw }
}

export default function BrandLogo({ width = 56, className = '' }) {
  const height = Math.round((width * 1040) / 875)
  const clipId = `rotor-window-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const boxRef = useRef(null)
  const stageRef = useRef(null)
  const gearRef = useRef(null)
  const ringRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const box = boxRef.current
    const stage = stageRef.current
    const gear = gearRef.current
    const ring = ringRef.current
    const cv = canvasRef.current
    const ctx = cv.getContext('2d')
    const motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
    let reduce = !!motionQuery?.matches
    let elapsed = 0
    let rafId = null
    let sleepId = null // between frames once the intro is over
    let ready = false
    let onScreen = false
    let alive = true
    let last = performance.now()
    const drips = [0, 0.33, 0.66].map((p) => ({ phase: p }))
    const embers = []
    const bubbles = []

    const setRotation = (t) => {
      gear.style.transform = `rotate(${rotationAngle(t, 30, 1) % 360}deg)`
      ring.style.transform = `rotate(${rotationAngle(t, 20, -1) % 360}deg)`
    }
    // the bitmap matches the small slot; drawing stays in the 1254 px coordinates
    const resizeCanvas = () => {
      const b = stage.getBoundingClientRect()
      const px = Math.min(S, Math.max(160, Math.ceil(b.width * (window.devicePixelRatio || 1))))
      if (cv.width !== px || cv.height !== px) {
        cv.width = px
        cv.height = px
      }
      ctx.setTransform(px / S, 0, 0, px / S, 0, 0)
    }
    const streamClip = () => {
      ctx.beginPath()
      ctx.moveTo(PATH[0].x - PATH[0].hw, PATH[0].y)
      for (let i = 1; i < PATH.length; i++) ctx.lineTo(PATH[i].x - PATH[i].hw, PATH[i].y)
      for (let i = PATH.length - 1; i >= 0; i--) ctx.lineTo(PATH[i].x + PATH[i].hw, PATH[i].y)
      ctx.closePath()
      ctx.clip()
    }
    const bathClip = () => {
      ctx.beginPath()
      ctx.ellipse(BATH.cx, BATH.cy, BATH.rx, BATH.ry, 0, 0, Math.PI * 2)
      ctx.clip()
    }
    const spawnEmber = (cx, cy, upBias, spreadX, life, size) => {
      embers.push({
        x: cx + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 6,
        vx: (Math.random() - 0.5) * spreadX,
        vy: upBias - Math.random() * 1.2,
        life: life * (0.6 + Math.random() * 0.8),
        age: 0,
        r: size * (0.6 + Math.random() * 0.9),
      })
    }
    const spawnBubble = () => {
      const a = Math.random() * 2 - 1
      const yf = Math.sqrt(Math.max(0, 1 - a * a))
      bubbles.push({
        x: BATH.cx + a * BATH.rx * 0.86,
        y: BATH.cy + (Math.random() * 0.5 - 0.25) * BATH.ry * yf,
        age: 0,
        life: 0.55 + Math.random() * 0.65,
        r0: 1 + Math.random() * 1.3,
        rmax: 4.5 + Math.random() * 5.5,
      })
    }

    const frame = (now) => {
      rafId = null
      const realDt = Math.max(0, (now - last) / 1000)
      const dt = Math.min(realDt, 0.1) // (up to 0.1 s: steps of ~0.05 s once calm)
      last = now
      if (!reduce) elapsed += realDt
      setRotation(reduce ? 0 : elapsed)
      ctx.clearRect(0, 0, S, S)

      if (!reduce) {
        const dtS = dt
        const t = elapsed
        // a brief brighter moment as the start-up finishes, then the normal level
        const boost = elapsed < 3.0 ? 0 : Math.max(0, 1 - (elapsed - 3.0) / 1.4)

        // the boiling bath
        ctx.save()
        bathClip()
        ctx.globalCompositeOperation = 'lighter'
        const bflick = (0.8 + 0.2 * Math.sin(t * 3.3) + 0.08 * Math.sin(t * 11.0)) * (1 + 0.5 * boost)
        const gB = ctx.createRadialGradient(BATH.cx, BATH.cy, 0, BATH.cx, BATH.cy, BATH.rx * 1.05)
        gB.addColorStop(0, `rgba(255,225,150,${(0.22 * bflick).toFixed(3)})`)
        gB.addColorStop(1, 'rgba(255,140,20,0)')
        ctx.fillStyle = gB
        ctx.beginPath()
        ctx.ellipse(BATH.cx, BATH.cy, BATH.rx * 1.05, BATH.ry * 1.3, 0, 0, Math.PI * 2)
        ctx.fill()
        let nBub = 2.6 * dtS * 60
        while (nBub > 0) {
          if (nBub >= 1 || Math.random() < nBub) spawnBubble()
          nBub -= 1
        }
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const bb = bubbles[i]
          bb.age += dtS
          if (bb.age >= bb.life) {
            spawnEmber(bb.x, bb.y - 2, -1.6, 1.4, 0.7, 1.6)
            bubbles.splice(i, 1)
            continue
          }
          const bt = bb.age / bb.life
          const rr = bb.r0 + (bb.rmax - bb.r0) * Math.min(bt / 0.7, 1)
          const al = bt < 0.7 ? 0.85 * (bt / 0.7) : 0.85 * (1 - (bt - 0.7) / 0.3)
          const gg = ctx.createRadialGradient(bb.x, bb.y, 0, bb.x, bb.y, rr)
          gg.addColorStop(0, `rgba(255,250,225,${al.toFixed(3)})`)
          gg.addColorStop(0.6, `rgba(255,190,70,${(al * 0.7).toFixed(3)})`)
          gg.addColorStop(1, 'rgba(255,120,20,0)')
          ctx.fillStyle = gg
          ctx.beginPath()
          ctx.ellipse(bb.x, bb.y, rr, rr * 0.45, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()

        // the pouring stream
        ctx.save()
        streamClip()
        ctx.globalCompositeOperation = 'lighter'
        drips.forEach((d) => {
          const cyc = 0.85
          const ph = ((t + d.phase * 0.85) % cyc) / cyc
          const y = Y0 + ph * (Y1 - Y0)
          const here = xAt(y)
          const g = ctx.createRadialGradient(here.x, y, 0, here.x, y, here.hw * 1.9)
          g.addColorStop(0, 'rgba(255,248,214,0.95)')
          g.addColorStop(0.45, 'rgba(255,196,70,0.55)')
          g.addColorStop(1, 'rgba(255,140,20,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.ellipse(here.x, y, here.hw * 1.9, 26, 0, 0, Math.PI * 2)
          ctx.fill()
        })
        const flick = 0.75 + 0.25 * Math.sin(t * 9.0) + 0.12 * Math.sin(t * 23.0)
        for (let yy = Y0; yy < Y1; yy += 6) {
          const s = xAt(yy)
          ctx.globalAlpha = 0.16 * flick
          ctx.fillStyle = 'rgba(255,232,170,1)'
          ctx.beginPath()
          ctx.ellipse(s.x, yy, s.hw * 0.55, 5, 0, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1
        ctx.restore()

        // glows at the spout and the pool
        const pulse1 = 0.7 + 0.3 * Math.sin(t * 5.2)
        const g1 = ctx.createRadialGradient(SPOUT.x, SPOUT.y, 0, SPOUT.x, SPOUT.y, 30 * pulse1)
        g1.addColorStop(0, 'rgba(255,244,200,0.8)')
        g1.addColorStop(1, 'rgba(255,140,20,0)')
        ctx.globalCompositeOperation = 'lighter'
        ctx.fillStyle = g1
        ctx.beginPath()
        ctx.arc(SPOUT.x, SPOUT.y, 30 * pulse1, 0, Math.PI * 2)
        ctx.fill()
        const pulse2 = (0.8 + 0.2 * Math.sin(t * 6.1 + 1.3)) * (1 + 0.35 * boost)
        const g2 = ctx.createRadialGradient(POOL.x, POOL.y, 0, POOL.x, POOL.y, POOL.rx * 1.15 * pulse2)
        g2.addColorStop(0, 'rgba(255,240,190,0.85)')
        g2.addColorStop(0.5, 'rgba(255,150,30,0.35)')
        g2.addColorStop(1, 'rgba(255,90,10,0)')
        ctx.fillStyle = g2
        ctx.beginPath()
        ctx.ellipse(POOL.x, POOL.y, POOL.rx * 1.15 * pulse2, POOL.ry * 2.2 * pulse2, 0, 0, Math.PI * 2)
        ctx.fill()

        // sparks
        let nPool = 0.9 * dtS * 60 * (1 + 0.8 * boost)
        let nSpout = 0.25 * dtS * 60 * (1 + 0.8 * boost)
        while (nPool > 0) {
          if (nPool >= 1 || Math.random() < nPool) spawnEmber(POOL.x, POOL.y - 4, -2.0, 2.2, 1.1, 2.6)
          nPool -= 1
        }
        while (nSpout > 0) {
          if (nSpout >= 1 || Math.random() < nSpout) spawnEmber(SPOUT.x, SPOUT.y + 4, -1.1, 1.6, 0.9, 1.8)
          nSpout -= 1
        }
        ctx.globalCompositeOperation = 'lighter'
        for (let i = embers.length - 1; i >= 0; i--) {
          const p = embers[i]
          p.age += dtS
          if (p.age >= p.life) {
            embers.splice(i, 1)
            continue
          }
          p.vy += 2.4 * dtS
          p.vx *= 1 - 0.5 * dtS
          p.x += p.vx * 60 * dtS
          p.y += p.vy * 60 * dtS
          const tt = p.age / p.life
          const al = 1 - tt
          const col = tt < 0.35 ? '255,240,190' : tt < 0.7 ? '255,178,50' : '226,73,11'
          ctx.beginPath()
          ctx.fillStyle = `rgba(${col},${(al * 0.95).toFixed(3)})`
          ctx.arc(p.x, p.y, Math.max(0.6, p.r * al), 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalCompositeOperation = 'source-over'
      }
      if (!reduce && !document.hidden && onScreen) {
        // full rate for the intro (spin-up and the bright moment), then about 20
        // frames a second — the slow rings and the flicker look the same, and the
        // page is otherwise idle between frames (performance review P2)
        if (elapsed < INTRO_S) rafId = requestAnimationFrame(frame)
        else
          sleepId = setTimeout(() => {
            sleepId = null
            rafId = requestAnimationFrame(frame)
          }, CALM_MS)
      }
    }

    // start / stop: runs only when the artwork is ready, on screen, the tab visible
    const sync = () => {
      clearTimeout(sleepId)
      sleepId = null
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
      reduce = !!motionQuery?.matches
      last = performance.now()
      if (reduce) {
        elapsed = 0
        embers.length = 0
        bubbles.length = 0
        ctx.clearRect(0, 0, S, S)
        setRotation(0)
      } else if (ready && onScreen && !document.hidden) {
        rafId = requestAnimationFrame(frame)
      }
    }

    resizeCanvas()
    const ro = new ResizeObserver(resizeCanvas)
    ro.observe(stage)
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      sync()
    })
    io.observe(box)
    motionQuery?.addEventListener?.('change', sync)
    document.addEventListener('visibilitychange', sync)

    // start once every layer is decoded, so all three appear together
    Promise.all(
      [...stage.querySelectorAll('img')].map((img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve())),
    ).then(() => {
      if (!alive) return
      ready = true
      sync()
    })

    return () => {
      alive = false
      clearTimeout(sleepId)
      if (rafId !== null) cancelAnimationFrame(rafId)
      ro.disconnect()
      io.disconnect()
      motionQuery?.removeEventListener?.('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  return (
    <span ref={boxRef} className={`brand-logo ${className}`} style={{ width, height }} role="img" aria-label="R TECHH logo">
      <svg width="0" height="0" aria-hidden="true" className="brand-logo-defs">
        <defs>
          <clipPath id={clipId} clipPathUnits="objectBoundingBox">
            <path d="M0 0 H1 V0.594896332 H0.813397129 C0.78708134 0.568580542 0.753588517 0.549441786 0.699362041 0.546251994 Q0.489633174 0.528708134 0.282296651 0.546251994 C0.23923445 0.549441786 0.201754386 0.562200957 0.163476874 0.591706539 H0 Z" />
          </clipPath>
        </defs>
      </svg>
      <span ref={stageRef} className="brand-logo-stage" aria-hidden="true">
        <span className="brand-logo-rotors" style={{ clipPath: `url(#${clipId})` }}>
          <img ref={gearRef} className="brand-logo-spin" src="/brand/logo-gear.webp" alt="" decoding="async" />
          <img ref={ringRef} className="brand-logo-spin" src="/brand/logo-ring.webp" alt="" decoding="async" />
        </span>
        <img className="brand-logo-fg" src="/brand/logo-fg.webp" alt="" decoding="async" />
        <canvas ref={canvasRef} className="brand-logo-flow" width={160} height={160} />
      </span>
    </span>
  )
}
