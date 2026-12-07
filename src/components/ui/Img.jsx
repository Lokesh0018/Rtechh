import { useLayoutEffect, useRef, useState } from 'react'
import { IMAGE_SIZES } from '../../data/imageSizes.js'

/* A photo that loads only as large as it is shown (2026-12-05, performance audit C2).
   scripts/generate-image-sizes.py writes WebP copies of every photo 240 / 480 / 960 / 1600 /
   2400 px wide (and a full-size WebP of each JPG / PNG) to public/images/_r and lists
   them in data/imageSizes.js; this offers them to the browser as a srcset, so a phone
   or a small card gets a small file and a large screen a large one.
   `sizes` says how wide the picture is shown. Without it, the picture measures the
   width it is laid out at — before anything is fetched or painted — and uses that
   (so a 300 px card asks for a ~480 px file, not the full photo). Pictures marked
   fetchPriority="high" (the page headers) use the full screen width.
   Anything not in the list (SVG flags, logos) is a plain <img>. */

const base = (src) => `/images/_r/${src.slice('/images/'.length).replace(/\.[a-z0-9]+$/i, '')}`

// "…-480.webp 480w, …-960.webp 960w, …" (or null if there are no copies)
export function srcSetOf(src) {
  const m = src && IMAGE_SIZES[src]
  if (!m || !m.v.length) return null
  const b = base(src)
  const set = m.v.map((w) => `${b}-${w}.webp ${w}w`)
  // the original is the largest choice unless a full-size WebP copy exists
  if (m.v[m.v.length - 1] !== m.w) set.push(`${src} ${m.w}w`)
  return set.join(', ')
}

// a resized copy at least `want` px wide (for CSS backgrounds and other single uses)
export function sizedSrc(src, want = 960) {
  const m = src && IMAGE_SIZES[src]
  if (!m) return src
  const w = m.v.find((x) => x >= want)
  return w ? `${base(src)}-${w}.webp` : src
}

export default function Img({ src, sizes, style, ...rest }) {
  const set = srcSetOf(src)
  // the photo's own shape, so its box is reserved before it loads (no jump). Passed as
  // --ar and applied by a zero-specificity rule in styles/base.css, so any stylesheet
  // that sets the picture's size or aspect-ratio still wins.
  const m = src && IMAGE_SIZES[src]
  const box = m ? { '--ar': `${m.w} / ${m.h}`, ...style } : style
  const ref = useRef(null)
  const measure = Boolean(set && !sizes && !rest.fetchPriority)
  const [laidOut, setLaidOut] = useState(null)

  // the width this picture is shown at (its own box, else its parent's)
  useLayoutEffect(() => {
    if (!measure) return
    const el = ref.current
    const w = el?.getBoundingClientRect().width || el?.parentElement?.getBoundingClientRect().width || 0
    setLaidOut(w > 0 ? `${Math.ceil(w)}px` : '100vw')
  }, [measure, src])

  if (!set) return <img ref={ref} src={src} style={box} {...rest} />
  // until measured (a moment before the first paint): no file chosen yet
  if (measure && !laidOut) return <img ref={ref} style={box} {...rest} />
  return <img ref={ref} src={sizedSrc(src, 960)} srcSet={set} sizes={sizes || laidOut || '100vw'} style={box} {...rest} />
}

// props for pictures that cannot use <Img> (animated motion.img, preloads):
// { src, srcSet, sizes } for the resized copies, or just { src }
export function rsp(src, sizes = '100vw') {
  const set = srcSetOf(src)
  return set ? { src: sizedSrc(src, 960), srcSet: set, sizes } : { src }
}

// the photo at its full original size, as WebP (the full-size copy of a JPG / PNG,
// made at quality 90 — same pixels, much smaller); a WebP original is returned as it
// is. For pictures that must show the whole photo: the Gallery, the photo viewer.
export function fullSrc(src) {
  const m = src && IMAGE_SIZES[src]
  if (!m || m.v[m.v.length - 1] !== m.w) return src
  return `${base(src)}-${m.w}.webp`
}
