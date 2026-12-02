/* Decorative steel gear with glowing orbit rings, drawn in SVG (no image file).
   The gear turns slowly and a light streak travels round the orbits; both stop for
   reduced-motion users via the global rule in styles.css. */

const TEETH = 14
const R_TIP = 100 // tooth tip radius
const R_ROOT = 84 // tooth root radius
const R_BORE = 56 // hole cut through the gear ring

function gearPath() {
  const step = (Math.PI * 2) / TEETH
  const pt = (r, a) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`
  let d = ''
  for (let i = 0; i < TEETH; i++) {
    const a = i * step
    // trapezoid tooth: root → tip rise → tip → tip fall → root
    d += `${i === 0 ? 'M' : 'L'}${pt(R_ROOT, a)} L${pt(R_TIP, a + step * 0.16)} L${pt(R_TIP, a + step * 0.44)} L${pt(R_ROOT, a + step * 0.6)} `
  }
  d += 'Z '
  // inner bore as a second sub-path, cut out with evenodd
  d += `M${R_BORE} 0 A${R_BORE} ${R_BORE} 0 1 0 ${-R_BORE} 0 A${R_BORE} ${R_BORE} 0 1 0 ${R_BORE} 0 Z`
  return d
}
const GEAR = gearPath()
const BOLTS = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2
  return [Math.cos(a) * 36, Math.sin(a) * 36]
})

export default function GearArt({ className = '' }) {
  return (
    <svg className={`gear-art ${className}`} viewBox="-200 -150 400 300" aria-hidden="true">
      <defs>
        <linearGradient id="ga-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef3f9" />
          <stop offset="0.28" stopColor="#8d9db4" />
          <stop offset="0.5" stopColor="#d3dcea" />
          <stop offset="0.72" stopColor="#4a5a72" />
          <stop offset="1" stopColor="#9fb0c6" />
        </linearGradient>
        <linearGradient id="ga-hub" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5d6e87" />
          <stop offset="1" stopColor="#1b2638" />
        </linearGradient>
        {/* molten core inside the chrome gear, with the cobalt orbit outside —
            the same three materials as the logo */}
        <radialGradient id="ga-core">
          <stop offset="0" stopColor="#fff3df" />
          <stop offset="0.3" stopColor="#fbb653" />
          <stop offset="0.65" stopColor="#f59a23" />
          <stop offset="1" stopColor="#b8650b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ga-orbit" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1082cc" stopOpacity="0" />
          <stop offset="0.35" stopColor="#1082cc" />
          <stop offset="0.6" stopColor="#dbe9f4" />
          <stop offset="1" stopColor="#1082cc" stopOpacity="0.15" />
        </linearGradient>
        <filter id="ga-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* back half of the orbits (behind the gear) */}
      <g className="ga-orbits" transform="rotate(-18)">
        <ellipse rx="182" ry="50" fill="none" stroke="url(#ga-orbit)" strokeWidth="1.2" opacity="0.5" />
        <ellipse rx="150" ry="36" fill="none" stroke="url(#ga-orbit)" strokeWidth="0.8" opacity="0.35" />
      </g>

      {/* faint technical rings */}
      <circle r="128" fill="none" stroke="rgba(95, 211, 247,0.18)" strokeWidth="1" strokeDasharray="2 6" />
      <circle r="116" fill="none" stroke="rgba(95, 211, 247,0.12)" strokeWidth="1" />

      <g className="ga-gear">
        <path d={GEAR} fill="url(#ga-steel)" fillRule="evenodd" stroke="rgba(132, 147, 165,0.55)" strokeWidth="1.2" />
        <circle r="74" fill="none" stroke="rgba(30,45,70,0.55)" strokeWidth="3" />
        <circle r="50" fill="url(#ga-hub)" stroke="#a9b8cc" strokeWidth="2" />
        {BOLTS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.2" fill="#0d1626" stroke="#8ea0b8" strokeWidth="1" />
        ))}
        <circle r="22" fill="#0b1422" stroke="#b9c7d8" strokeWidth="2.5" />
      </g>
      <circle r="26" fill="url(#ga-core)" className="ga-core" />

      {/* front arc of the orbit with a travelling light */}
      <g transform="rotate(-18)">
        <path d="M -182 0 A 182 50 0 0 0 182 0" fill="none" stroke="url(#ga-orbit)" strokeWidth="1.4" />
        <ellipse className="ga-spark" rx="182" ry="50" fill="none" stroke="#dbe9f4" strokeWidth="2" strokeLinecap="round" filter="url(#ga-glow)" pathLength="1000" strokeDasharray="70 930" />
      </g>
    </svg>
  )
}
