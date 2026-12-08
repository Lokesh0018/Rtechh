import Counter from './Counter.jsx'

const places = (s) => (s.split('.')[1] || '').length
const COUNT = { duration: 1.6, repeat: true, margin: '0px 0px -5% 0px' }

/* A statistic that counts up whenever it comes into view, ending on exactly the
   written value: "30+", "2.6-51" (both ends count), "100%", "15,000+". Anything
   that isn't a number is shown as written. */
export default function StatValue({ value }) {
  const range = /^([\d.]+)\s*-\s*([\d.]+)(.*)$/.exec(value)
  const single = /^([\d,]*\.?\d+)(.*)$/.exec(value)
  let inner = value
  if (range) {
    inner = (
      <>
        <Counter to={Number(range[1])} decimals={places(range[1])} {...COUNT} />-
        <Counter to={Number(range[2])} decimals={places(range[2])} {...COUNT} />
        {range[3]}
      </>
    )
  } else if (single && !/^(19|20)\d{2}$/.test(value)) {
    // (a year such as "2026" is shown as written, not counted up from 0)
    const raw = single[1]
    inner = (
      <>
        <Counter to={Number(raw.replace(/,/g, ''))} decimals={places(raw)} grouping={raw.includes(',')} {...COUNT} />
        {single[2]}
      </>
    )
  }
  return (
    <dd>
      {/* the final figure for screen readers; the counting one is only the look */}
      <span className="sr-only">{value}</span>
      <span aria-hidden="true">{inner}</span>
    </dd>
  )
}
