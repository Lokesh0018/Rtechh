/* The closing banner's moving picture (EnquiryBand.jsx).
   The banner background is the R TECHH reference picture itself (/images/cta/cta-plate.jpg,
   its words, buttons and logo painted out). Nothing is drawn over it; its own pixels
   are moved:
   - the molten stream runs down out of the ladle, speeding up as it falls, and the
     molten river along the bottom flows away from the splash (a flow map: two
     copies of the picture slide along the flow and cross-fade, so it never jumps);
   - the splash boils and the metal in the ladle turns slowly;
   - heat haze ripples upward over the hot metal;
   - the light from the metal flickers a little;
   - small sparks fly from the splash and the lip and fall back under gravity.
   flow.png and fx.png (half size) say where and which way: flow.png R,G = direction ×
   speed (0.5 = still); fx.png R = boiling, G = heat haze, B = flicker.
   It runs only while asked to (on screen), draws one still frame otherwise, and
   returns null where WebGL is not available (the page then shows the still picture). */

const PW = 1657 // the picture's size in its own pixels
const PH = 357
const SHIFT = 110 // how far the picture slides per cycle at full speed (picture px)

const VERT = `attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`

const FRAG = `precision highp float;
uniform sampler2D uPlate;
uniform sampler2D uFlow;
uniform sampler2D uFx;
uniform vec2 uRes;   // canvas size, device px
uniform vec3 uMap;   // scale, left, top: picture px -> device px
uniform float uTime;
const vec2 PS = vec2(${PW}.0, ${PH}.0);

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) { return 0.6 * noise(p) + 0.3 * noise(p * 2.1 + 7.3) + 0.1 * noise(p * 4.3 + 1.7); }
vec3 pic(vec2 p) { return texture2D(uPlate, clamp(p, vec2(0.5), PS - 0.5) / PS).rgb; }

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec2 p = (frag - uMap.yz) / uMap.x;
  vec2 uv = clamp(p, vec2(0.5), PS - 0.5) / PS;
  vec2 flow = (texture2D(uFlow, uv).rg - 0.5) * 2.0;
  vec3 fx = texture2D(uFx, uv).rgb;
  float t = uTime;

  // heat haze: fine ripples rising over the hot metal
  vec2 haze = vec2(fbm(p * vec2(0.09, 0.05) + vec2(0.0, t * 1.8)), fbm(p * vec2(0.07, 0.04) + vec2(4.1, t * 1.4))) - 0.5;
  vec2 off = haze * fx.g * 2.6;
  // boiling at the splash, slow turning in the ladle
  vec2 boil = vec2(fbm(p * 0.11 + vec2(t * 0.9, -t * 1.7)), fbm(p * 0.11 + vec2(9.2 - t * 1.1, t * 0.6))) - 0.5;
  off += boil * fx.r * 5.0;
  vec2 q = p + off;

  // the flow: two copies slide along it and cross-fade; each spot is a little out of
  // step with its neighbours so the cross-fade never pulses as one
  float lag = noise(p * 0.035) * 0.8;
  float ph0 = fract(t * 1.15 + lag);
  float ph1 = fract(t * 1.15 + lag + 0.5);
  float mixw = abs(0.5 - ph0) * 2.0;
  vec2 d = flow * ${SHIFT}.0;
  vec3 col = mix(pic(q - d * ph0), pic(q - d * ph1), mixw);

  // the light from the metal flickers a little
  float fl = fbm(vec2(t * 2.3, 1.7) + p * 0.004) - 0.5;
  col *= 1.0 + fx.b * (0.1 * fl + 0.035 * sin(t * 11.0 + p.y * 0.05));
  gl_FragColor = vec4(col, 1.0);
}`

/* where the sparks come from (picture px) */
const SPLASH = [1497, 331]
const LIP = [1529, 206]

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const im = new Image()
    im.decoding = 'async'
    im.onload = () => resolve(im)
    im.onerror = reject
    im.src = src
  })

function compile(gl, type, src) {
  const sh = gl.createShader(type)
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn('pourScene shader:', gl.getShaderInfoLog(sh))
    return null
  }
  return sh
}

export function createPourScene(canvas, sparkCanvas, { plate, flow, fx, maxDpr = 1.5, sparks: withSparks = true } = {}) {
  let gl = null
  try {
    gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  } catch {
    gl = null
  }
  if (!gl) return null
  const vs = compile(gl, gl.VERTEX_SHADER, VERT)
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
  if (!vs || !fs) return null
  const prog = gl.createProgram()
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null
  gl.useProgram(prog)

  // one triangle over the whole canvas
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
  const U = {
    plate: gl.getUniformLocation(prog, 'uPlate'),
    flow: gl.getUniformLocation(prog, 'uFlow'),
    fx: gl.getUniformLocation(prog, 'uFx'),
    res: gl.getUniformLocation(prog, 'uRes'),
    map: gl.getUniformLocation(prog, 'uMap'),
    time: gl.getUniformLocation(prog, 'uTime'),
  }
  gl.uniform1i(U.plate, 0)
  gl.uniform1i(U.flow, 1)
  gl.uniform1i(U.fx, 2)

  const texture = (img, unit) => {
    const t = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, t)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    return t
  }

  const ctx = withSparks ? sparkCanvas?.getContext('2d') : null
  let layout = null // { w, h, s, ox, oy } in CSS px
  let dpr = 1
  let ready = false
  let lost = false
  let running = false
  let raf = 0
  let last = 0
  let clock = Math.random() * 20 // seconds of animation shown so far
  const sparks = []
  let splashAcc = 0
  let lipAcc = 0

  const isReady = Promise.all([plate, flow, fx].map(loadImage)).then(([a, b, c]) => {
    if (lost) return
    texture(a, 0)
    texture(b, 1)
    texture(c, 2)
    ready = true
    draw()
    canvas.classList.add('is-live')
  })
  isReady.catch(() => {}) // without the pictures the still background stays

  const onLost = (e) => {
    e.preventDefault()
    lost = true
    stop()
    canvas.classList.remove('is-live')
  }
  canvas.addEventListener('webglcontextlost', onLost)

  /* --------------------------------------------------------------- sparks */
  const rand = (a, b) => a + Math.random() * (b - a)
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5
  function spawn(fromLip) {
    if (sparks.length > 150) return
    if (fromLip) {
      // droplets spat from the lip, out to the left
      const ang = Math.PI + gauss() * 0.5 - 0.25
      const sp = rand(50, 150)
      sparks.push({ x: LIP[0] + rand(-4, 4), y: LIP[1] + rand(-2, 4), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, age: 0, life: rand(0.3, 0.6), w: Math.random() })
    } else {
      // from the splash: mostly up and out, falling back quickly
      const ang = -Math.PI / 2 + gauss() * 0.8
      const sp = 110 + Math.pow(Math.random(), 1.6) * 260
      sparks.push({ x: SPLASH[0] + rand(-14, 14), y: SPLASH[1] + rand(-3, 3), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, age: 0, life: rand(0.22, 0.75), w: Math.random() })
    }
  }
  function stepSparks(dt) {
    splashAcc += dt * 48
    lipAcc += dt * 4
    while (splashAcc >= 1) {
      splashAcc -= 1
      spawn(false)
    }
    while (lipAcc >= 1) {
      lipAcc -= 1
      spawn(true)
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i]
      p.vy += 900 * dt
      p.vx *= 1 - 1.1 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.age += dt
      if (p.age >= p.life || p.y > PH + 4) sparks.splice(i, 1)
    }
  }
  function drawSparks() {
    if (!ctx || !layout) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, layout.w, layout.h)
    ctx.globalCompositeOperation = 'lighter'
    ctx.lineCap = 'round'
    const { s, ox, oy } = layout
    for (const p of sparks) {
      const f = p.age / p.life
      const a = Math.pow(1 - f, 1.2) * (0.55 + 0.45 * p.w)
      const rgb = f < 0.2 ? '255,244,214' : f < 0.5 ? '255,196,98' : '255,128,36'
      ctx.strokeStyle = `rgba(${rgb},${a.toFixed(3)})`
      ctx.lineWidth = Math.max(0.6, (0.6 + 0.7 * p.w) * s)
      ctx.beginPath()
      ctx.moveTo(ox + p.x * s, oy + p.y * s)
      // a short streak along its path (motion blur of about 1/40 s)
      ctx.lineTo(ox + (p.x - p.vx * 0.026) * s, oy + (p.y - p.vy * 0.026) * s)
      ctx.stroke()
    }
  }

  /* ---------------------------------------------------------------- frames */
  function draw() {
    if (!ready || lost || !layout) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(U.res, canvas.width, canvas.height)
    gl.uniform3f(U.map, layout.s * dpr, layout.ox * dpr, layout.oy * dpr)
    gl.uniform1f(U.time, clock)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    drawSparks()
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    clock += dt
    stepSparks(dt)
    draw()
    raf = requestAnimationFrame(frame)
  }
  function start() {
    if (running || lost) return
    running = true
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  function stop() {
    running = false
    cancelAnimationFrame(raf)
  }

  /* the banner's size and where the picture sits in it (CSS px) */
  function setLayout(L) {
    layout = L
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    const w = Math.max(1, Math.round(L.w * dpr))
    const h = Math.max(1, Math.round(L.h * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    if (ctx && (sparkCanvas.width !== w || sparkCanvas.height !== h)) {
      sparkCanvas.width = w
      sparkCanvas.height = h
    }
    if (!running) draw()
  }

  function destroy() {
    stop()
    canvas.removeEventListener('webglcontextlost', onLost)
    lost = true
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }

  return { setLayout, start, stop, destroy, ready: isReady }
}

/* where the picture sits in a banner of w × h CSS px: it covers the banner, kept to
   the right (the ladle) when the banner is narrower than the picture's shape */
export function placePicture(w, h) {
  const s = Math.max(w / PW, h / PH)
  return { w, h, s, ox: w - PW * s, oy: (h - PH * s) / 2 }
}
export const PICTURE = { width: PW, height: PH }
