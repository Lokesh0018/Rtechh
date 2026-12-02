import { CircleDot, DraftingCompass, Factory, Flag, Globe2, HardHat, Truck, Zap } from 'lucide-react'

/* One line icon per kind of milestone, matched on its tag. */
const BY_TAG = [
  [/FOUNDED/, Flag],
  [/EQUIPMENT SUPPLY/, Truck],
  [/FIRST EPC/, HardHat],
  [/EXPORT/, Globe2],
  [/DESIGN & EQUIPMENT/, Zap],
  [/DESIGN/, DraftingCompass],
  [/EPC ORDER|EPC/, Factory],
]

export function milestoneIcon(tag = '') {
  const t = tag.toUpperCase()
  for (const [rx, Icon] of BY_TAG) if (rx.test(t)) return Icon
  return CircleDot
}
