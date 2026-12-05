import FurnaceSparks from './FurnaceSparks.jsx'
import './SparksBackdrop.css'

/* The furnace-sparks backdrop for a dark page header (Gallery, Global): deep navy,
   a molten glow along the foot, faint warm smoke rising, embers in three depths with
   tap bursts and a swirl round the pointer (FurnaceSparks.jsx), and a soft edge
   vignette. `watch` is the header's ref: the sparks run only while it is on screen
   and react to the pointer over it. Put it first inside a positioned header with
   `isolation: isolate`. */
export default function SparksBackdrop({ watch }) {
  return (
    <div className="sbk" aria-hidden="true">
      <span className="sbk-molten" />
      <span className="sbk-smoke is-a" />
      <span className="sbk-smoke is-b" />
      <FurnaceSparks watch={watch} />
      <span className="sbk-edge" />
    </div>
  )
}
