/* Section heading in the logo's two finishes: chrome (like "R TECHH") then
   cobalt (like "PROWESS"). Splits at " & " when the heading has one, otherwise
   the last `blue` words are cobalt. The full text stays readable to screen readers. */
export default function TwoTone({ text, blue = 1, stacked = true }) {
  let first
  let last
  if (text.includes(' & ')) {
    const i = text.indexOf(' & ')
    first = text.slice(0, i)
    last = text.slice(i + 1) // keeps the "& "
  } else {
    const words = text.split(' ')
    first = words.slice(0, -blue).join(' ')
    last = words.slice(-blue).join(' ')
  }
  return (
    <span className={`tt ${stacked ? 'tt-stacked' : ''}`} aria-label={text}>
      <span className="tt-chrome" aria-hidden="true">
        {first}
      </span>{' '}
      <span className="tt-cobalt" aria-hidden="true">
        {last}
      </span>
    </span>
  )
}
