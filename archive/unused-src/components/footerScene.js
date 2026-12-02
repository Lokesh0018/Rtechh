/* Footer background: "industrial energy in motion", drawn with three.js.
   Loaded on demand (dynamic import) only when the footer comes near the screen.

   Layers, back to front:
     - perspective engineering floor grid with a slow scan wave
     - metallic gear trains (meshing pairs turn at speeds set by their tooth counts)
     - cyan energy pulses travelling along curved technical paths
     - molten ferro particles drifting upward, with occasional white-hot sparks
   The camera follows the mouse a little (parallax). Brand colours only:
   navy #070D17, silver steel, cyan #1082cc, furnace orange #F59A23. */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const CYAN = new THREE.Color('#1082cc')
const ORANGE = new THREE.Color('#f59a23')
const NAVY = new THREE.Color('#1b1c21') // matches the footer's steel-blue base so the fog blends in

/* ---------------------------------------------------------------- gears */
function gearGeometry({ teeth, r, depth = 1.6, holes = 6 }) {
  const tip = r
  const root = r - Math.max(0.55, r * 0.09)
  const step = (Math.PI * 2) / teeth
  const shape = new THREE.Shape()
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    const pts = [
      [root, a],
      [tip, a + step * 0.18],
      [tip, a + step * 0.42],
      [root, a + step * 0.6],
    ]
    pts.forEach(([rad, ang], k) => {
      const x = rad * Math.cos(ang)
      const y = rad * Math.sin(ang)
      if (i === 0 && k === 0) shape.moveTo(x, y)
      else shape.lineTo(x, y)
    })
  }
  shape.closePath()
  // bore and lightening holes
  const bore = new THREE.Path()
  bore.absarc(0, 0, r * 0.2, 0, Math.PI * 2, true)
  shape.holes.push(bore)
  const ringR = (root + r * 0.2) / 2 + r * 0.04
  const holeR = Math.min(r * 0.16, (Math.PI * ringR) / holes - r * 0.05)
  for (let i = 0; i < holes; i++) {
    const a = (i / holes) * Math.PI * 2
    const h = new THREE.Path()
    h.absarc(ringR * Math.cos(a), ringR * Math.sin(a), holeR, 0, Math.PI * 2, true)
    shape.holes.push(h)
  }
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2,
    curveSegments: 20,
  })
  geo.translate(0, 0, -depth / 2)
  return geo
}

function makeGear(spec, material, hubMaterial) {
  const group = new THREE.Group()
  const gear = new THREE.Mesh(gearGeometry(spec), material)
  group.add(gear)
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(spec.r * 0.27, spec.r * 0.27, (spec.depth || 1.6) + 0.9, 32, 1, true), hubMaterial)
  hub.rotation.x = Math.PI / 2
  group.add(hub)
  const cap = new THREE.Mesh(new THREE.TorusGeometry(spec.r * 0.27, 0.12, 10, 40), hubMaterial)
  cap.position.z = ((spec.depth || 1.6) + 0.9) / 2
  group.add(cap)
  group.position.set(...spec.pos)
  group.rotation.set(spec.tilt?.[0] || 0, spec.tilt?.[1] || 0, spec.phase || 0)
  group.userData = { speed: spec.speed, spin: gear }
  return group
}

/* ------------------------------------------------------- particle sprite */
function spriteTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grd.addColorStop(0, 'rgba(255,255,255,1)')
  grd.addColorStop(0.25, 'rgba(255,220,170,0.9)')
  grd.addColorStop(0.6, 'rgba(245,154,35,0.25)')
  grd.addColorStop(1, 'rgba(245,154,35,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 64, 64)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/* --------------------------------------------------------- energy lines */
const lineVertex = /* glsl */ `
  attribute float t;
  varying float vT;
  void main() {
    vT = t;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const lineFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uOffset;
  uniform vec3 uColor;
  varying float vT;
  void main() {
    float head = fract(uTime * uSpeed + uOffset);
    float d = vT - head;
    float trail = d < 0.0 && d > -0.22 ? 1.0 + d / 0.22 : 0.0;
    trail = trail * trail;
    float alpha = 0.06 + trail * 0.85;
    gl_FragColor = vec4(uColor * (0.7 + trail * 0.8), alpha);
  }
`

/* ------------------------------------------------------------ floor grid */
const floorVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`
const floorFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  varying vec3 vWorld;
  float gridLine(float v, float size, float width) {
    float g = abs(fract(v / size - 0.5) - 0.5) * size;
    return 1.0 - smoothstep(0.0, width, g);
  }
  void main() {
    float minor = max(gridLine(vWorld.x, 2.0, 0.05), gridLine(vWorld.z, 2.0, 0.05)) * 0.35;
    float major = max(gridLine(vWorld.x, 10.0, 0.07), gridLine(vWorld.z, 10.0, 0.07));
    float g = max(minor, major);
    // fades with distance from the viewer
    float fade = smoothstep(-48.0, -6.0, vWorld.z) * (1.0 - smoothstep(4.0, 14.0, vWorld.z));
    // scan wave travelling away from the viewer
    float scanZ = mod(uTime * 6.0, 60.0) - 50.0;
    float scan = exp(-pow((vWorld.z - scanZ) / 1.6, 2.0));
    float alpha = g * fade * (0.22 + scan * 0.6);
    gl_FragColor = vec4(uColor * (0.8 + scan * 0.6), alpha);
  }
`

export function initFooterScene(host, { reduce = false, small = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1 : 1.5))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.95
  renderer.setClearColor(0x000000, 0)
  renderer.domElement.className = 'fz-canvas'
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(NAVY, 26, 62)
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  scene.environment = envTex

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 200)
  camera.position.set(0, 0.5, 30)
  const lookAt = new THREE.Vector3(0, -0.5, -6)

  // lighting: dim ambient, cyan key from above right, small furnace-orange sources low
  scene.add(new THREE.AmbientLight(0x1a2a40, 0.6))
  const cyanLight = new THREE.PointLight(CYAN, 85, 70, 1.6)
  cyanLight.position.set(26, 9, 10)
  scene.add(cyanLight)
  const orangeLight = new THREE.PointLight(ORANGE, 70, 55, 1.6)
  orangeLight.position.set(-8, -9, 8)
  scene.add(orangeLight)
  const rim = new THREE.DirectionalLight(0xd5dee8, 0.6)
  rim.position.set(-10, 12, 6)
  scene.add(rim)

  /* gears */
  const steel = new THREE.MeshStandardMaterial({ color: 0x7d8a98, metalness: 1, roughness: 0.38, envMapIntensity: 0.55 })
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x4b5058, metalness: 1, roughness: 0.45, envMapIntensity: 0.45 })
  const hubSteel = new THREE.MeshStandardMaterial({ color: 0xa8b5c4, metalness: 1, roughness: 0.28, envMapIntensity: 0.7 })
  // base angular speed (rad/s) for a 36-tooth gear; meshing gears turn opposite at teeth ratio
  const w = 0.07
  const specs = [
    // right edge: a large pair, partly beyond the frame
    { teeth: 36, r: 9, pos: [45, -3, -5], speed: w, holes: 8, tilt: [0.12, -0.35] },
    { teeth: 20, r: 5, pos: [32.6, -7.2, -5], speed: (-w * 36) / 20, phase: Math.PI / 20, holes: 5, tilt: [0.12, -0.35] },
    // left edge: a pair set further back
    { teeth: 26, r: 6.5, pos: [-50, 13, -11], speed: w * 0.6, holes: 6, tilt: [-0.1, 0.4] },
    { teeth: 16, r: 4, pos: [-41.2, 9.4, -11], speed: (-w * 0.6 * 26) / 16, phase: Math.PI / 16, holes: 4, tilt: [-0.1, 0.4] },
    // deep background, low and dim in the fog
    { teeth: 44, r: 13, pos: [-6, -21, -26], speed: w * 0.35, holes: 10, tilt: [0.5, 0] },
    { teeth: 14, r: 3.2, pos: [44, 12, -14], speed: -w * 1.4, holes: 4, tilt: [0, -0.5] },
  ]
  const gears = specs.map((sp, i) => makeGear(sp, i === 4 || i === 5 ? darkSteel : steel, hubSteel))
  const gearLayer = new THREE.Group()
  gears.forEach((g) => gearLayer.add(g))
  scene.add(gearLayer)

  /* floor grid */
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 70, 1, 1),
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uColor: { value: CYAN } },
      vertexShader: floorVertex,
      fragmentShader: floorFragment,
      transparent: true,
      depthWrite: false,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, -7.5, -20)
  scene.add(floor)

  /* energy lines along curved technical paths */
  const paths = [
    [[-34, -4, -2], [-18, -1, -4], [-6, -6, -6], [6, -2, -4], [16, 4, -7], [34, 2, -9]],
    [[-34, 8, -14], [-20, 10, -12], [-8, 4, -10], [4, 8, -12], [18, 12, -14], [34, 10, -16]],
    [[-30, -9, 2], [-14, -8, 1], [0, -9.5, 0], [14, -8, 1], [30, -9, 2]],
    [[8, 14, -8], [12, 6, -6], [10, -2, -5], [16, -8, -4], [26, -12, -6]],
  ]
  const lines = paths.map((pts, i) => {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)))
    const n = 260
    const positions = new Float32Array(n * 3)
    const ts = new Float32Array(n)
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1)
      const p = curve.getPoint(u)
      positions.set([p.x, p.y, p.z], k * 3)
      ts[k] = u
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('t', new THREE.BufferAttribute(ts, 1))
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uSpeed: { value: 0.07 + i * 0.018 }, uOffset: { value: i * 0.27 }, uColor: { value: CYAN } },
      vertexShader: lineVertex,
      fragmentShader: lineFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const line = new THREE.Line(geo, mat)
    scene.add(line)
    return line
  })

  /* molten ferro particles */
  const COUNT = small ? 70 : 160
  const pPos = new Float32Array(COUNT * 3)
  const pCol = new Float32Array(COUNT * 3)
  const pVel = new Float32Array(COUNT)
  const pSeed = new Float32Array(COUNT)
  const hot = new THREE.Color('#ffe2b0')
  const spawn = (i, anyHeight) => {
    pPos[i * 3] = (Math.random() - 0.5) * 64
    pPos[i * 3 + 1] = anyHeight ? -12 + Math.random() * 24 : -12 - Math.random() * 3
    pPos[i * 3 + 2] = -10 + Math.random() * 18
    const spark = Math.random() < 0.08 // occasional white-hot spark, faster
    pVel[i] = spark ? 2.4 + Math.random() * 1.6 : 0.5 + Math.random() * 0.9
    const c = spark ? hot : ORANGE
    pCol.set([c.r, c.g, c.b], i * 3)
    pSeed[i] = Math.random() * 100
  }
  for (let i = 0; i < COUNT; i++) spawn(i, true)
  const pGeo = new THREE.BufferGeometry()
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3))
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3))
  const sprite = spriteTexture()
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.42,
      map: sprite,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    }),
  )
  scene.add(particles)

  /* size + parallax */
  const resize = () => {
    const wPx = host.clientWidth
    const hPx = host.clientHeight
    if (!wPx || !hPx) return
    renderer.setSize(wPx, hPx, false)
    camera.aspect = wPx / hPx
    // keep a similar horizontal field on tall phone footers
    camera.fov = camera.aspect < 1 ? 58 : 34
    camera.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(resize)
  ro.observe(host)

  const target = { x: 0, y: 0 }
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return
    const r = host.getBoundingClientRect()
    target.x = ((e.clientX - r.left) / r.width - 0.5) * 2
    target.y = ((e.clientY - r.top) / r.height - 0.5) * 2
  }
  const onLeave = () => {
    target.x = 0
    target.y = 0
  }
  const footer = host.closest('footer') || host
  footer.addEventListener('pointermove', onMove)
  footer.addEventListener('pointerleave', onLeave)

  /* loop (only while the footer is on screen) */
  const clock = new THREE.Clock()
  let elapsed = 0
  let raf = null
  let visible = false
  const step = (dt) => {
    elapsed += dt
    for (const g of gears) g.userData.spin.parent.rotation.z += g.userData.speed * dt
    floor.material.uniforms.uTime.value = elapsed
    for (const l of lines) l.material.uniforms.uTime.value = elapsed
    for (let i = 0; i < COUNT; i++) {
      pPos[i * 3 + 1] += pVel[i] * dt
      pPos[i * 3] += Math.sin(elapsed * 0.8 + pSeed[i]) * 0.012
      if (pPos[i * 3 + 1] > 13) spawn(i, false)
    }
    pGeo.attributes.position.needsUpdate = true
    // furnace light flickers gently
    orangeLight.intensity = 62 + Math.sin(elapsed * 3.1) * 6 + Math.sin(elapsed * 7.3) * 3
    // parallax: camera drifts toward the mouse, layers separate by depth
    camera.position.x += (target.x * 2.2 - camera.position.x) * 0.04
    camera.position.y += (0.5 - target.y * 1.2 - camera.position.y) * 0.04
    camera.lookAt(lookAt)
  }
  const frame = () => {
    raf = visible ? requestAnimationFrame(frame) : null
    const dt = Math.min(clock.getDelta(), 0.05)
    step(dt)
    renderer.render(scene, camera)
  }
  const io = new IntersectionObserver(
    ([e]) => {
      visible = e.isIntersecting
      if (visible && !raf && !reduce) {
        clock.getDelta()
        raf = requestAnimationFrame(frame)
      }
    },
    { rootMargin: '100px' },
  )
  if (reduce) {
    // one still frame: the environment is there, nothing moves
    step(0.016)
    renderer.render(scene, camera)
  } else {
    io.observe(host)
  }

  return {
    dispose() {
      io.disconnect()
      ro.disconnect()
      footer.removeEventListener('pointermove', onMove)
      footer.removeEventListener('pointerleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
      scene.traverse((o) => {
        o.geometry?.dispose()
        if (o.material) [].concat(o.material).forEach((m) => m.dispose())
      })
      sprite.dispose()
      envTex.dispose()
      pmrem.dispose()
      renderer.dispose()
      // give the drawing surface back to the browser now (see globeScene.js)
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
