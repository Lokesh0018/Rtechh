/* The R TECHH logo.
   /brand/rtechh-logo-animated.html is the original animated logo file, copied byte for byte.
   It is embedded as-is (the same way the source site embeds it) so the artwork is
   never redrawn, recoloured or re-composited here. Size it with `width`; the logo
   keeps its own 875:1040 proportions. */
export default function BrandLogo({ width = 56, className = '' }) {
  const height = Math.round((width * 1040) / 875)
  return (
    <span className={`brand-logo ${className}`} style={{ width, height }}>
      <iframe
        src="/brand/rtechh-logo-animated.html"
        title="R TECHH logo"
        width={width}
        height={height}
        loading="eager"
        tabIndex={-1}
        aria-hidden="true"
        allowtransparency="true"
      />
    </span>
  )
}
