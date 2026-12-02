/* Molten metal for the closing call-to-action banner, drawn live on the GPU (one
   WebGL fragment shader over the whole banner, no library):
   - along the bottom, a strip of dark rocky ground with thin veins of molten metal
     running through it, glowing and flowing outwards;
   - on wider banners, a large steel ladle at the top right, tilted and cropped by the
     edge, with molten metal in its mouth, pouring a thick glowing stream that falls in
     a curve into a round steel basin on the ground; the basin's surface ripples where
     the stream lands and the splash throws sparks; warm light spreads around it and
     the air shimmers above it.
   Everything outside the metal, steel and ground is light only (added on top of the
   banner), so the banner's own background shows through. The words and buttons sit
   clear of all of it (the banner keeps room for it). */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes;      // canvas size, device px
uniform float uDpr;
uniform float uTime;    // seconds
uniform float uGround;  // height of the ground strip, css px
uniform float uPour;    // 1: ladle + stream + basin
uniform vec2 uLip;      // the ladle's lip, css px from the bottom-left
uniform float uScale;   // ladle size (1 = a 300px tall banner)

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}
// heat 0..1 -> colour: black-red, deep red, orange, amber, yellow, white-hot
vec3 ramp(float h) {
  vec3 c0 = vec3(0.09, 0.02, 0.01), c1 = vec3(0.40, 0.06, 0.02), c2 = vec3(0.86, 0.26, 0.03);
  vec3 c3 = vec3(1.0, 0.56, 0.10), c4 = vec3(1.0, 0.83, 0.40), c5 = vec3(1.0, 0.97, 0.86);
  if (h < 0.25) return mix(c0, c1, h / 0.25);
  if (h < 0.50) return mix(c1, c2, (h - 0.25) / 0.25);
  if (h < 0.70) return mix(c2, c3, (h - 0.50) / 0.20);
  if (h < 0.88) return mix(c3, c4, (h - 0.70) / 0.18);
  return mix(c4, c5, clamp((h - 0.88) / 0.12, 0.0, 1.0));
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float sdRoundBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

// the ground's uneven top edge, and the veins running through it
float groundTop(float x) { return uGround * (0.62 + 0.22 * sin(x * 0.011 + 0.7) + 0.12 * sin(x * 0.029 + 2.1) + 0.06 * sin(x * 0.071)); }
float vein1(float x) { return groundTop(x) - uGround * 0.24 + 2.5 * sin(x * 0.043 + 1.0); }
float vein2(float x) { return uGround * 0.26 + uGround * 0.12 * sin(x * 0.017 + 3.0) + 2.0 * sin(x * 0.061); }
// the stream leaves the lip moving left and falls in a curve
float streamX(float y) { return uLip.x - 4.2 * uScale * sqrt(max(uLip.y - y, 0.0)); }

void main() {
  vec2 pc = gl_FragCoord.xy / uDpr;
  float t = uTime;
  float S = uScale;
  vec3 col = vec3(0.0);
  float a = 0.0;

  // where the stream lands: the middle of the basin
  float yG = groundTop(uLip.x - 50.0 * S);
  float xI = streamX(yG + 10.0 * S);
  vec2 pool = vec2(xI, groundTop(xI) + 8.0 * S);
  float rx = 78.0 * S, ry = 13.0 * S;
  float pour = uPour;
  // which way the veins flow: outwards from the basin (or to the left with no basin)
  float away = pour > 0.5 ? abs(pc.x - pool.x) : -pc.x;

  // ------------------------------------------------- warm light round the pour
  if (pour > 0.5) {
    float L = length((pc - pool - vec2(0.0, 50.0 * S)) * vec2(0.8, 1.0));
    col += vec3(1.0, 0.42, 0.10) * 0.30 * exp(-L / (230.0 * S));
  }

  // ------------------------------------------------------------- the ground
  float gt = groundTop(pc.x);
  if (pc.y < gt + 1.5) {
    float r = fbm(vec2(pc.x / 38.0, pc.y / 16.0));
    vec3 g = mix(vec3(0.020, 0.032, 0.060), vec3(0.075, 0.100, 0.155), r);
    g += vec3(0.10, 0.17, 0.30) * smoothstep(3.0, 0.0, gt - pc.y) * 0.8;          // cool light on the edge
    if (pour > 0.5) g += vec3(1.0, 0.45, 0.12) * 0.40 * exp(-length(pc - pool) / (110.0 * S)); // lit by the basin
    float m = smoothstep(gt + 1.5, gt - 1.5, pc.y);
    col = mix(col, g, m);
    a = max(a, m);
  }
  // thin veins of molten metal in the ground, flowing outwards
  {
    float f = 0.6 + 0.4 * fbm(vec2(away / 26.0 - t * 1.3, pc.y / 9.0));
    float d1 = abs(pc.y - vein1(pc.x));
    float w1 = 1.3 + 1.1 * noise(vec2(pc.x / 34.0, 2.0));
    float inG = smoothstep(gt + 1.0, gt - 2.0, pc.y);
    float c1 = smoothstep(w1 + 1.0, w1 - 0.6, d1) * inG;
    col = mix(col, ramp(0.72 + 0.26 * f), c1);
    col += vec3(1.0, 0.48, 0.12) * 0.65 * f * exp(-d1 / 5.0) * (0.35 + 0.65 * inG);
    float d2 = abs(pc.y - vein2(pc.x));
    float c2 = smoothstep(1.6, 0.3, d2) * inG;
    col = mix(col, ramp(0.62 + 0.25 * f), c2 * 0.85);
    col += vec3(1.0, 0.45, 0.10) * 0.35 * f * exp(-d2 / 4.0) * inG;
  }

  if (pour > 0.5) {
    // ------------------------------------------------- the basin on the ground
    vec2 q = pc - pool;
    float rxo = rx * 1.15, ryo = ry * 1.30, wallH = 18.0 * S;
    float ax = abs(q.x);
    if (ax < rxo + 2.0) {
      float k = sqrt(max(1.0 - (q.x / rxo) * (q.x / rxo), 0.0));
      float topLow = -ryo * k, bottom = -wallH - ryo * k;
      if (q.y < topLow + 1.0 && q.y > bottom - 1.0) {                               // its front wall
        float u = q.x / rxo;
        float shade = 0.42 + 0.58 * pow(1.0 - u * u, 0.6);
        vec3 w = mix(vec3(0.06, 0.05, 0.05), vec3(0.34, 0.30, 0.28), shade);
        w += vec3(0.22, 0.26, 0.34) * smoothstep(0.80, 1.0, abs(u));                 // soft light on its ends
        w *= 0.85 + 0.3 * fbm(q / (10.0 * S));                                       // worn steel
        w += vec3(1.0, 0.48, 0.14) * 0.55 * exp((q.y - topLow) / 6.0);              // glow from the metal
        float m = smoothstep(rxo + 1.0, rxo - 1.0, ax) * smoothstep(bottom - 1.0, bottom + 1.0, q.y) * smoothstep(topLow + 1.0, topLow - 1.0, q.y);
        col = mix(col, w, m);
        a = max(a, m);
      }
    }
    float e = length(q / vec2(rx, ry));
    float eo = length(q / vec2(rxo, ryo));
    if (eo < 1.02) {                                                               // its rim
      float rimL = smoothstep(1.02, 0.98, eo) * smoothstep(0.96, 1.02, e);
      vec3 rc = vec3(0.45, 0.40, 0.38) + vec3(1.0, 0.50, 0.15) * 0.55;
      col = mix(col, rc, rimL);
      a = max(a, rimL);
    }
    if (e < 1.0) {                                                                 // the molten surface
      float dI = length(q * vec2(1.0, 3.0));
      float n = fbm(vec2(q.x / 14.0 + t * 0.6, q.y / 4.0 - t * 0.4));
      float h = 0.74 + 0.16 * n + 0.28 * exp(-dI / (16.0 * S)) + 0.10 * sin(dI * 0.25 / S - t * 9.0) * exp(-dI / (60.0 * S));
      float m = smoothstep(1.0, 0.94, e);
      col = mix(col, ramp(clamp(h, 0.0, 1.0)), m);
      a = max(a, m);
    }
    // heat shimmer above it
    if (q.y > 0.0 && ax < rxo * 1.4) {
      float sh = fbm(vec2(pc.x / 20.0, pc.y / 18.0 - t * 1.6));
      col += vec3(1.0, 0.55, 0.18) * 0.10 * sh * exp(-q.y / (60.0 * S)) * smoothstep(rxo * 1.4, rxo * 0.6, ax) * (1.0 - a);
    }

    // ------------------------------------------------- the ladle at the top right
    // local frame (in 300px-banner units): origin at the lip, x along the rim, y out of its mouth
    float ang = 0.9;
    vec2 lp = rot(-ang) * (pc - uLip) / S;
    float RIM = 170.0, BODY = 185.0;
    float xs = lp.x + 0.10 * min(lp.y, 0.0);
    float dB = sdRoundBox(vec2(xs, lp.y) - vec2(RIM * 0.5, -BODY * 0.5), vec2(RIM * 0.5, BODY * 0.5), 30.0);
    float dSp = max(max(-lp.x - 14.0 + abs(lp.y + 2.0) * 1.1, lp.x - 8.0), abs(lp.y + 2.0) - 9.0); // the spout
    float dL = min(dB, dSp);
    vec2 mC = vec2(RIM * 0.5, 2.0);
    float em = length((lp - mC) / vec2(RIM * 0.5 - 6.0, RIM * 0.17));                 // its open mouth
    // the hanger: a pivot on its side and an arm going up out of the banner
    vec2 piv = vec2(RIM * 0.56, -BODY * 0.42);
    float dPiv = length(lp - piv) - 17.0;
    vec2 ad = normalize(vec2(1.0, 0.25));
    vec2 rp = lp - piv;
    float along = dot(rp, ad);
    float dArm = along > 0.0 ? abs(dot(rp, vec2(-ad.y, ad.x))) - 7.0 : 1e5;
    if (dL < 2.0 || em < 1.25 || dPiv < 2.0 || dArm < 2.0) {
      float u = clamp(xs / RIM, 0.0, 1.0);
      float shade = 0.22 + 0.78 * pow(sin(3.14159 * u), 0.7);
      shade *= mix(0.55, 1.0, smoothstep(-BODY, 0.0, lp.y));
      vec3 steel = mix(vec3(0.05, 0.045, 0.045), vec3(0.40, 0.35, 0.32), shade);
      steel += vec3(0.80, 0.78, 0.78) * exp(-pow((u - 0.30) / 0.05, 2.0)) * 0.28;      // polished stripe
      float rib = smoothstep(4.0, 2.0, abs(lp.y + 62.0)) + smoothstep(4.0, 2.0, abs(lp.y + 132.0));
      steel *= 1.0 - 0.45 * rib;
      steel *= 0.82 + 0.36 * fbm(lp / 18.0);                                         // worn, rust-dark steel
      steel += vec3(1.0, 0.45, 0.12) * 0.60 * exp(lp.y / 26.0) * (1.0 - 0.5 * u);     // lit by its own metal
      steel += vec3(1.0, 0.45, 0.12) * 0.35 * exp(-length(lp) / 40.0);                 // and by the pour
      steel *= 0.60 + 0.40 * smoothstep(0.0, -3.0, dL);                               // dark outline
      float m = smoothstep(1.0, -1.0, dL);
      col = mix(col, steel, m);
      a = max(a, m);
      // the arm and the pivot
      float mA = smoothstep(1.0, -1.0, dArm);
      vec3 armC = vec3(0.10, 0.10, 0.12) + vec3(0.30, 0.32, 0.36) * smoothstep(7.0, 0.0, abs(dot(rp, vec2(-ad.y, ad.x)) + 3.0)) * 0.6;
      col = mix(col, armC, mA);
      a = max(a, mA);
      float mP = smoothstep(1.0, -1.0, dPiv);
      float pr = length(lp - piv) / 17.0;
      vec3 pivC = mix(vec3(0.42, 0.40, 0.42), vec3(0.08, 0.08, 0.09), smoothstep(0.55, 0.75, pr)) + vec3(1.0, 0.45, 0.12) * 0.15;
      col = mix(col, pivC, mP);
      a = max(a, mP);
      // its thick rim and the molten metal in its mouth, flowing to the lip
      if (em < 1.25) {
        float rimL = smoothstep(1.25, 1.12, em) * smoothstep(0.94, 1.04, em);
        col = mix(col, vec3(0.50, 0.44, 0.40) + vec3(1.0, 0.50, 0.15) * 0.45, rimL);
        a = max(a, rimL);
        // inside the mouth: the far inner wall, dark and lit orange, and the molten metal
        // pooled towards the lip side, its edge rippling
        float mm = smoothstep(1.0, 0.95, em);
        float surf = mC.y + RIM * 0.17 * (0.05 + 0.10 * sin(lp.x * 0.06 + t * 2.0));
        float wallMix = smoothstep(surf - 2.0, surf + 3.0, lp.y);
        float depthIn = clamp((lp.y - surf) / (RIM * 0.17), 0.0, 1.0);
        vec3 inner = mix(vec3(0.95, 0.42, 0.10), vec3(0.16, 0.07, 0.04), pow(depthIn, 0.6));
        inner *= 0.85 + 0.3 * fbm(lp / 12.0);
        float hm = 0.70 + 0.22 * fbm(vec2(lp.x / 16.0 + t * 1.1, lp.y / 6.0)) + 0.12 * smoothstep(RIM * 0.5, 0.0, lp.x);
        vec3 inside = mix(ramp(clamp(hm, 0.0, 1.0)), inner, wallMix);
        col = mix(col, inside, mm);
        a = max(a, mm);
      }
    }
    // glow out of its mouth
    col += vec3(1.0, 0.50, 0.12) * 0.40 * exp(-max(em - 1.0, 0.0) * 2.0) * smoothstep(-10.0, 12.0, lp.y) * (1.0 - a);

    // ------------------------------------------- the thick stream from the lip
    float yTop = uLip.y + 2.0, yBot = pool.y - 2.0;
    if (pc.y > yBot - 16.0 && pc.y < yTop + 30.0) {
      float s = clamp((uLip.y - pc.y) / max(uLip.y - pool.y, 1.0), 0.0, 1.0);
      float xc = streamX(pc.y) + 1.5 * S * sin(pc.y * 0.07 / S + t * 8.0);
      float hw = (13.0 - 5.0 * s) * S + 1.4 * S * sin(pc.y * 0.12 / S - t * 14.0);
      float dx = abs(pc.x - xc);
      if (dx < hw + 1.5 && pc.y < yTop && pc.y > yBot) {
        float streak = fbm(vec2((pc.x - xc) / (3.0 * S), pc.y / (28.0 * S) + t * 3.2));
        float heat = 0.70 + 0.30 * streak + 0.25 * pow(1.0 - dx / hw, 2.0);
        float m = smoothstep(hw + 1.0, hw - 1.0, dx);
        col = mix(col, ramp(clamp(heat, 0.0, 1.0)), m);
        a = max(a, m);
      }
      col += vec3(1.0, 0.50, 0.12) * 0.65 * exp(-max(dx - hw, 0.0) / (16.0 * S)) * (1.0 - a)
        * smoothstep(yBot - 12.0, yBot + 12.0, pc.y) * smoothstep(yTop + 28.0, yTop - 6.0, pc.y);
    }

    // ------------------------------------------------ sparks from the splash
    vec2 dpI = pc - pool;
    if (abs(dpI.x) < 280.0 * S && dpI.y > -20.0 && dpI.y < 240.0 * S) {
      for (int i = 0; i < 36; i++) {
        float fi = float(i);
        float r1 = hash(vec2(fi, 1.3)), r2 = hash(vec2(fi, 7.1)), r3 = hash(vec2(fi, 3.7));
        float T = 0.8 + r1 * 1.2;
        float ph = fract(t / T + r2);
        vec2 v = vec2((r3 - 0.55) * 230.0, 110.0 + r1 * 170.0) * S;
        vec2 p = pool + vec2(0.0, 4.0) + v * ph + vec2(0.0, -280.0 * S * ph * ph);
        vec2 vel = v + vec2(0.0, -560.0 * S * ph);
        vec2 dir = normalize(vel + vec2(0.0001));
        vec2 dp = pc - p;
        float al = clamp(dot(dp, -dir), 0.0, 8.0);
        float dd = length(dp + dir * al);
        col += vec3(1.0, 0.76, 0.36) * (1.0 - ph) * exp(-dd * dd / 1.1) * 1.15;
      }
    }
  }

  // embers drifting up off the veins here and there
  {
    float cw = 80.0;
    float ci = floor(pc.x / cw);
    for (int k = -1; k <= 1; k++) {
      float c = ci + float(k);
      float r = hash(vec2(c, 9.2));
      if (r < 0.5) continue;
      float T = 2.4 + r * 2.2;
      float ph = fract(t / T + hash(vec2(c, 4.4)));
      float ex = (c + 0.2 + 0.6 * hash(vec2(c, 2.2))) * cw + sin(ph * 6.0 + c) * 8.0;
      float ey = vein1(ex) + ph * 60.0;
      vec2 dp = pc - vec2(ex, ey);
      col += vec3(1.0, 0.62, 0.22) * (1.0 - ph) * exp(-dot(dp, dp) / 2.0) * 0.8;
    }
  }

  gl_FragColor = vec4(col, a);
}
`

function compile(gl, type, src) {
  const s = gl.createShader(type)
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s)
    gl.deleteShader(s)
    throw new Error(log || 'shader compile failed')
  }
  return s
}

/* Returns a small controller, or null when WebGL is not available.
   layout: { ground (css px), pour (bool), lip: [x, y] css px from the bottom-left, scale } */
export function createMoltenScene(canvas, { maxDpr = 1.5, fps = 60 } = {}) {
  let gl
  try {
    gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' })
  } catch {
    gl = null
  }
  if (!gl) return null

  let prog
  try {
    prog = gl.createProgram()
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || 'link failed')
  } catch (err) {
    console.warn('Molten scene unavailable:', err)
    return null
  }
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(prog, 'aPos')
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
  const U = {}
  for (const n of ['uRes', 'uDpr', 'uTime', 'uGround', 'uPour', 'uLip', 'uScale']) U[n] = gl.getUniformLocation(prog, n)

  let layout = { ground: 34, pour: false, lip: [0, 0], scale: 1 }
  let dpr = 1
  let raf = 0
  let running = false
  let lost = false
  const t0 = performance.now()
  let lastDraw = 0
  const minGap = 1000 / fps - 2

  const resize = () => {
    const r = canvas.getBoundingClientRect()
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
    const w = Math.max(1, Math.round(r.width * dpr))
    const h = Math.max(1, Math.round(r.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
  }
  const draw = (seconds) => {
    if (lost) return
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform2f(U.uRes, canvas.width, canvas.height)
    gl.uniform1f(U.uDpr, dpr)
    gl.uniform1f(U.uTime, seconds % 1000)
    gl.uniform1f(U.uGround, layout.ground)
    gl.uniform1f(U.uPour, layout.pour ? 1 : 0)
    gl.uniform2f(U.uLip, layout.lip[0], layout.lip[1])
    gl.uniform1f(U.uScale, layout.scale)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
  }
  const loop = (now) => {
    raf = requestAnimationFrame(loop)
    if (now - lastDraw < minGap) return
    lastDraw = now
    draw((now - t0) / 1000)
  }
  const onLost = (e) => {
    e.preventDefault()
    lost = true
  }
  canvas.addEventListener('webglcontextlost', onLost)

  return {
    setLayout(next) {
      layout = { ...layout, ...next }
      resize()
      if (!running) draw(14) // a still frame until it runs (and for reduced motion)
    },
    start() {
      if (running || lost) return
      running = true
      raf = requestAnimationFrame(loop)
    },
    stop() {
      running = false
      cancelAnimationFrame(raf)
    },
    destroy() {
      running = false
      cancelAnimationFrame(raf)
      canvas.removeEventListener('webglcontextlost', onLost)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
