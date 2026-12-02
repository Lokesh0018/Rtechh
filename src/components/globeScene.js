/* 3D Earth for the Global page, drawn with three.js (loaded on demand). Made like a
   "Vox"-style explainer map: a real satellite Earth (NASA Blue Marble) in space with
   a soft blue atmosphere; India (HQ) and every client country pinned with its flag;
   arcs from India to each country. When a country is chosen, the Earth turns so the
   route from India to it faces the viewer, zooming in or out to fit; the route
   lights up orange and draws itself, a light runs along it, and the country's pin
   pulses. The Earth can be dragged round with the mouse.

   initGlobeScene(host, { locations, homeLabel, onPick, reduce }) → { setActive(i), dispose() } */
import * as THREE from 'three'
import { CSS2DObject, CSS2DRenderer } from 'three/examples/jsm/renderers/CSS2DRenderer.js'

const BLUE = new THREE.Color('#2b95dc')
const ORANGE = new THREE.Color('#f59a23')
const FLAG = { India: 'in', Oman: 'om', Zambia: 'zm', 'United Arab Emirates (Dubai)': 'ae', Bhutan: 'bt', Bangladesh: 'bd', Georgia: 'ge', Egypt: 'eg' }
const CODE = { India: 'IN', Oman: 'OM', Zambia: 'ZM', 'United Arab Emirates (Dubai)': 'AE', Bhutan: 'BT', Bangladesh: 'BD', Georgia: 'GE', Egypt: 'EG' }

// latitude / longitude → point on a sphere of radius r, matching three's sphere UVs
// (an equirectangular texture: longitude -180 at the left edge)
function toVec(lat, lng, r = 1) {
  const phi = ((lng + 180) / 360) * Math.PI * 2
  const theta = ((90 - lat) * Math.PI) / 180
  return new THREE.Vector3(-r * Math.cos(phi) * Math.sin(theta), r * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta))
}
// the globe rotation that brings direction v to the front (facing the camera, north up)
const viewOf = (v) => ({ x: Math.asin(THREE.MathUtils.clamp(v.y, -1, 1)), y: -Math.atan2(v.x, v.z) })
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export function initGlobeScene(host, { locations, homeLabel = 'INDIA (HQ)', onPick = () => {}, reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.domElement.className = 'g3d-canvas'
  host.appendChild(renderer.domElement)

  const labels = new CSS2DRenderer()
  labels.domElement.className = 'g3d-labels'
  host.appendChild(labels.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
  camera.position.set(0, 0, 3.4)

  // light: mostly even (the map reads clearly), a little shading from the upper left
  scene.add(new THREE.AmbientLight(0xffffff, 1.6))
  const sun = new THREE.DirectionalLight(0xffffff, 1.1)
  sun.position.set(-3, 2, 4)
  scene.add(sun)

  // (the stars are the section's starfield picture behind the transparent canvas)

  // the Earth turns inside this group
  const globe = new THREE.Group()
  scene.add(globe)
  const tex = new THREE.TextureLoader().load('/assets/globe/earth-blue-marble.jpg', () => render())
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), new THREE.MeshPhongMaterial({ map: tex, shininess: 6, specular: new THREE.Color(0x1a2a3a) }))
  globe.add(earth)

  // atmosphere: a soft blue rim
  const atmosphere = new THREE.Mesh(
    new THREE.SphereGeometry(1.1, 64, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      uniforms: { c: { value: new THREE.Color('#4aa8ec') } },
      vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'uniform vec3 c; varying vec3 vN; void main(){ float i = pow(0.72 - dot(vN, vec3(0.0, 0.0, 1.0)), 3.0); gl_FragColor = vec4(c, 1.0) * i; }',
    }),
  )
  scene.add(atmosphere)

  // pins, flags and routes
  const home = locations.find((l) => l.country === 'India') || locations[0]
  const H = toVec(home.lat, home.lng)
  const pins = locations.map((l, i) => {
    const isHome = l === home
    const v = toVec(l.lat, l.lng)
    const dot = new THREE.Mesh(new THREE.SphereGeometry(isHome ? 0.016 : 0.012, 16, 12), new THREE.MeshBasicMaterial({ color: isHome ? BLUE : ORANGE }))
    dot.position.copy(v.clone().multiplyScalar(1.004))
    globe.add(dot)
    // a ring that pulses round the chosen country
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.02, 0.026, 40), new THREE.MeshBasicMaterial({ color: isHome ? BLUE : ORANGE, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }))
    ring.position.copy(v.clone().multiplyScalar(1.006))
    ring.lookAt(v.clone().multiplyScalar(2))
    globe.add(ring)
    // label: flag + code (India: "INDIA (HQ)")
    const el = document.createElement('button')
    el.type = 'button'
    el.className = `g3d-pin${isHome ? ' is-home' : ''}`
    el.setAttribute('aria-label', `${l.country}: ${l.projectsCount}`)
    el.innerHTML = `<img src="/assets/flags/${FLAG[l.country] || 'in'}.svg" alt="" draggable="false" /><span>${isHome ? homeLabel : CODE[l.country] || ''}</span>`
    el.addEventListener('click', () => onPick(i))
    const label = new CSS2DObject(el)
    label.center.set(0, 0.5) // the label sits to the right of its pin
    label.position.copy(v.clone().multiplyScalar(1.01))
    globe.add(label)
    // route from India, bowed up off the surface
    let route = null
    if (!isHome) {
      const ang = H.angleTo(v)
      const mid = H.clone().add(v).normalize().multiplyScalar(1 + 0.12 + ang * 0.28)
      const curve = new THREE.QuadraticBezierCurve3(H.clone().multiplyScalar(1.004), mid, v.clone().multiplyScalar(1.004))
      const thin = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(80)), new THREE.LineBasicMaterial({ color: 0x8fc3ec, transparent: true, opacity: 0.45 }))
      globe.add(thin)
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 96, 0.0055, 8, false), new THREE.MeshBasicMaterial({ color: ORANGE }))
      tube.visible = false
      globe.add(tube)
      const comet = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffe2b0 }))
      comet.visible = false
      globe.add(comet)
      route = { curve, thin, tube, comet, total: tube.geometry.index.count, ang }
    }
    return { l, v, dot, ring, el, label, route, isHome }
  })

  // ---------------------------------------------------------------- view
  // it opens far out in space, the Earth small and turned away, then zooms in close
  // on India once it is first on screen. Every country is then visited as a flight
  // from India (asked for: zoom in and go to each location from India): the camera
  // comes back down close over India, lifts off along the route as the route draws
  // itself and a light runs ahead on it like a plane, and comes down close over the
  // country. India itself: the camera simply settles close over India.
  const startView = viewOf(H)
  const view = { x: startView.x + 0.35, y: startView.y + 2.6, z: 12 } // current rotation and camera distance
  let started = false // the opening zoom waits until the Earth is first on screen
  let opened = false
  let active = -1
  let legs = [] // the flight plan still to fly, one leg after another
  let leg = null // the leg being flown: { from, to, dur, t0, peak, hold, route }
  let nextAt = 0 // when the next leg may start (after a short stop over India)
  let arrived = 0 // when the camera came down over the chosen country
  // the nearest the camera may come and still show the whole Earth (with its glow)
  // inside the frame, whatever the frame's shape
  const fitZ = () => {
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const narrow = Math.min(1, camera.aspect) // a tall frame is limited by its width
    return 1.12 / (half * narrow) + 0.15
  }
  // "close" over a place: as near as the camera can come with the whole Earth still in
  // the frame (asked for: zooming in cut the Earth off into the dark edges); the zoom
  // is the camera drawing back during each flight and coming in again on arrival
  const closeZ = () => fitZ()
  const closeOn = (v) => {
    const w = viewOf(v)
    return { x: w.x - 0.02, y: w.y, z: closeZ() }
  }
  // reduced motion: no flights, the whole route in one still view
  const overview = (i) => {
    const p = pins[i]
    if (!p || p.isHome) return { ...viewOf(H), z: fitZ() }
    return { ...viewOf(H.clone().add(p.v).normalize()), z: fitZ() + p.route.ang * 0.7 }
  }
  // plan the flights to country i from where the camera is now
  const plan = (i) => {
    const p = pins[i]
    const first = !opened
    opened = true
    const india = closeOn(H)
    legs = []
    leg = null
    // (fast, asked for: the opening zoom 2 s; back to India 0.5 s, a 0.12 s stop,
    // out in 0.8 s)
    if (!p || p.isHome) {
      legs.push({ to: india, dur: first ? 2000 : 600, peak: first ? 0 : closeZ() * 1.15 })
    } else {
      const overIndia = Math.abs(wrap(view.y - india.y)) < 0.05 && Math.abs(view.x - india.x) < 0.05 && Math.abs(view.z - india.z) < 0.15
      if (!overIndia) legs.push({ to: india, dur: first ? 2000 : 500, peak: first ? 0 : closeZ() * 1.15, hold: 120 })
      // out along the route: the camera draws back further for far countries
      legs.push({ to: closeOn(p.v), dur: 800, peak: closeZ() * (1.12 + p.route.ang * 0.18), route: p.route })
    }
    nextAt = performance.now()
  }
  const setActive = (i) => {
    if (i === active) return
    active = i
    arrived = 0
    pins.forEach((p, k) => {
      p.el.classList.toggle('is-on', k === i)
      if (p.route) {
        p.route.tube.visible = k === i
        p.route.tube.geometry.setDrawRange(0, 0)
        p.route.comet.visible = false
        p.route.thin.material.opacity = k === i ? 0.15 : 0.45
      }
      p.ring.material.opacity = 0
    })
    if (reduce) {
      const t = overview(i)
      Object.assign(view, t, { y: view.y + wrap(t.y - view.y) })
      pins[i]?.route?.tube.geometry.setDrawRange(0, Infinity)
      opened = true
      render()
      return
    }
    if (started) plan(i) // otherwise it waits for the Earth to come on screen
    render()
  }

  // ------------------------------------------------------------- dragging
  let drag = null
  const canvas = renderer.domElement
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y }
    // the reader takes over: the flight stops where it is
    legs = []
    leg = null
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return
    view.y = drag.vy + (e.clientX - drag.x) * 0.006
    view.x = THREE.MathUtils.clamp(drag.vx + (e.clientY - drag.y) * 0.004, -1.2, 1.2)
    render()
  })
  const up = () => (drag = null)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)

  // -------------------------------------------------------------- render
  const camDir = new THREE.Vector3()
  const wp = new THREE.Vector3()
  function render() {
    globe.rotation.set(view.x, view.y, 0, 'XYZ')
    camera.position.set(0, 0, view.z)
    camera.lookAt(0, 0, 0)
    globe.updateMatrixWorld()
    // labels on the far side of the Earth are hidden
    camDir.copy(camera.position).normalize()
    const far = view.z > 6.5 // during the opening zoom the flags wait until the Earth is close
    pins.forEach((p) => {
      p.label.getWorldPosition(wp)
      const show = !far && wp.normalize().dot(camDir) > 0.18
      p.el.style.opacity = show ? '1' : '0'
      p.el.style.pointerEvents = show ? 'auto' : 'none'
    })
    renderer.render(scene, camera)
    labels.render(scene, camera)
  }

  let raf = 0
  let visible = true
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    if (!visible) return
    // the next leg of the flight, once the stop over India is over
    if (!leg && legs.length && now >= nextAt) {
      leg = legs.shift()
      leg.from = { ...view }
      leg.to = { ...leg.to, y: view.y + wrap(leg.to.y - view.y) } // the short way round
      leg.t0 = now
    }
    if (leg) {
      const k = Math.min(1, (now - leg.t0) / leg.dur)
      const e = ease(k)
      const { from, to } = leg
      view.x = from.x + (to.x - from.x) * e
      view.y = from.y + (to.y - from.y) * e
      // the camera rises towards the middle of the leg and comes down at its end
      const base = from.z + (to.z - from.z) * e
      view.z = base + Math.max(0, (leg.peak || 0) - base) * Math.sin(Math.PI * k)
      if (leg.route) {
        // out along the route: it draws itself under the camera, the light ahead
        const step = 8 * 6
        leg.route.tube.geometry.setDrawRange(0, Math.round((leg.route.total * e) / step) * step)
        leg.route.comet.visible = true
        leg.route.comet.position.copy(leg.route.curve.getPoint(e))
      }
      if (k >= 1) {
        if (leg.route) arrived = now
        nextAt = now + (leg.hold || 0)
        leg = null
      }
    }
    const p = pins[active]
    if (p && !reduce) {
      // landed: the whole route shows and a light keeps running along it from India
      if (p.route && arrived) {
        p.route.tube.geometry.setDrawRange(0, Infinity)
        p.route.comet.visible = true
        p.route.comet.position.copy(p.route.curve.getPoint(((now - arrived) / 1000) % 1))
      }
      // the chosen pin pulses
      const pulse = (now / 1000) % 1
      p.ring.scale.setScalar(1 + pulse * 2.2)
      p.ring.material.opacity = 0.85 * (1 - pulse)
    } else if (p && p.route) {
      p.route.tube.geometry.setDrawRange(0, Infinity)
    }
    render()
  }
  raf = requestAnimationFrame(loop)

  // only work while on screen
  const io = new IntersectionObserver(
    ([en]) => {
      visible = en.isIntersecting
      // gone off screen: put the Earth back far out in space, so the next time the
      // section comes into view it zooms in again
      if (!en.isIntersecting && started && !reduce) {
        started = false
        opened = false
        legs = []
        leg = null
        arrived = 0
        pins.forEach((p) => {
          if (p.route) {
            p.route.tube.geometry.setDrawRange(0, 0)
            p.route.comet.visible = false
          }
        })
        Object.assign(view, { x: startView.x + 0.35, y: startView.y + 2.6, z: 12 })
        render()
      }
      // well on screen: the opening zoom to India, then the flight to the chosen country
      if (en.isIntersecting && en.intersectionRatio > 0.35 && !started) {
        started = true
        if (!reduce && active >= 0) plan(active)
      }
    },
    { threshold: [0, 0.35, 0.6] },
  )
  io.observe(host)

  const resize = () => {
    const w = host.clientWidth
    const h = host.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    labels.setSize(w, h)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
    render()
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(host)

  return {
    setActive,
    dispose() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      scene.traverse((o) => {
        o.geometry?.dispose()
        if (o.material) [].concat(o.material).forEach((m) => m.dispose())
      })
      tex.dispose()
      renderer.dispose()
      // give the drawing surface back to the browser now (dispose alone keeps it, and
      // browsers allow only a few at once)
      renderer.forceContextLoss()
      renderer.domElement.remove()
      labels.domElement.remove()
    },
  }
}
