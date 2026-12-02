import { AnimatePresence, motion } from 'framer-motion'
import { ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FOOTER, SERVICES_MENU } from '../data/home.js'
import './servicesMega.css'

const EASE = [0.16, 1, 0.3, 1]

/* shared by the Services and Projects panels */
export const megaMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 6 },
  transition: { duration: 0.25, ease: EASE },
}

/* fetch every group's photos once, so switching groups never shows an empty frame */
export function usePreload(groups) {
  useEffect(() => {
    groups.forEach((x) => x.photos.forEach((src) => (new Image().src = src)))
  }, [groups])
}

/* four photographs, wide-narrow over narrow-wide, fading when the group changes */
export function MegaPhotos({ id, photos }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={id} className="smm-photos" aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
        {photos.map((src, k) => (
          <img key={src} src={src} alt="" className={`smm-ph-${k}`} />
        ))}
      </motion.div>
    </AnimatePresence>
  )
}

/* the line along the bottom: Discuss Project and the phone number */
export function MegaFoot({ onClose }) {
  const phone = FOOTER.phones[0]
  return (
    <p className="smm-foot">
      Didn’t find what you are looking for?
      <Link to="/contact" onClick={onClose}>
        DISCUSS PROJECT
      </Link>
      <span aria-hidden="true">|</span>
      <a href={`tel:${phone.replace(/\s/g, '')}`}>CALL {phone}</a>
    </p>
  )
}

/* Desktop "Services" mega menu: a wide dark panel under the bar. Left, the four
   service groups (pointing at one makes it active) and "View all services"; middle,
   that group's services and capabilities; right, four real site photographs; along
   the bottom, a line with Discuss Project and the phone number. */
export default function ServicesMega({ onClose }) {
  const { pathname } = useLocation()
  // open on the group of the page we're on, otherwise the first
  const here = SERVICES_MENU.findIndex((g) => [...g.services, ...g.capabilities].some((l) => l.to === pathname))
  const [g, setG] = useState(here < 0 ? 0 : here)
  const group = SERVICES_MENU[g]
  usePreload(SERVICES_MENU)

  const link = (l) => (
    <li key={l.to}>
      <Link to={l.to} className={l.to === pathname ? 'is-current' : ''} onClick={onClose}>
        {l.label}
      </Link>
    </li>
  )

  return (
    <motion.div className="smm" {...megaMotion}>
      <div className="smm-main">
        <div className="smm-groups">
          <ul>
            {SERVICES_MENU.map((x, i) => (
              <li key={x.label}>
                <button type="button" className={i === g ? 'is-on' : ''} aria-pressed={i === g} onMouseEnter={() => setG(i)} onFocus={() => setG(i)} onClick={() => setG(i)}>
                  {x.label}
                </button>
              </li>
            ))}
          </ul>
          <Link to="/services" className="smm-all" onClick={onClose}>
            VIEW ALL SERVICES <ChevronRight size={16} aria-hidden="true" />
          </Link>
        </div>

        <div className="smm-links">
          <div>
            <p className="smm-col">SERVICES</p>
            <ul>{group.services.map(link)}</ul>
          </div>
          <div>
            <p className="smm-col">CAPABILITIES</p>
            <ul>{group.capabilities.map(link)}</ul>
          </div>
        </div>

        <MegaPhotos id={g} photos={group.photos} />
      </div>

      <MegaFoot onClose={onClose} />
    </motion.div>
  )
}
