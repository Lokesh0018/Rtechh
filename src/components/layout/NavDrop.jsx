import { m as motion } from 'framer-motion'
import {
  Boxes,
  CalendarDays,
  CircleCheck,
  ClipboardList,
  Construction,
  DraftingCompass,
  Factory,
  Flame,
  HardHat,
  Layers,
  Recycle,
  Truck,
  Wrench,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import './NavDrop.css'

const EASE = [0.16, 1, 0.3, 1]
// the small symbol before each row (the `icon` key in SERVICES_DROP / PROJECTS_DROP)
const ICONS = {
  all: Layers,
  design: DraftingCompass,
  steel: Construction,
  equipment: Truck,
  epc: Factory,
  briquetting: Boxes,
  sintering: Flame,
  recovery: Recycle,
  om: Wrench,
  pmc: ClipboardList,
  ongoing: HardHat,
  upcoming: CalendarDays,
  commissioned: CircleCheck,
}

/* Desktop menu dropdown (Services and Projects): a white rounded card under the
   menu word, one row per link with a small grey symbol before it. The page you're
   on, and the row you point at, turn soft orange. */
export default function NavDrop({ items, onClose }) {
  const { pathname, search } = useLocation()
  const here = pathname + search
  return (
    <motion.ul
      className="ndd"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.22, ease: EASE }}
    >
      {items.map((s) => {
        const Icon = ICONS[s.icon] ?? Layers
        const on = s.to === here
        return (
          <li key={s.to}>
            <Link to={s.to} className={on ? 'is-current' : ''} aria-current={on ? 'page' : undefined} onClick={onClose}>
              <Icon size={19} strokeWidth={2} aria-hidden="true" />
              <span>{s.label}</span>
            </Link>
          </li>
        )
      })}
    </motion.ul>
  )
}
