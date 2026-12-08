import { AnimatePresence, m as motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { ArrowRight, ChevronDown, Mail, Menu, Phone, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { BRAND, BRAND_ONE_WORD, FOOTER, NAV, PROJECTS_DROP, SERVICES_DROP, TAGLINE } from '../../data/site.js'
import { getLenis } from '../../hooks/useLenis.js'
import BrandLogo from '../ui/BrandLogo.jsx'
import NavDrop from './NavDrop.jsx'

const EASE = [0.16, 1, 0.3, 1]
// routes whose page starts on a light background: before the first scroll the clear
// bar shows navy words there instead of white
const LIGHT_TOP = [] // (the Gallery and Global headers are dark now, 2026-12-05)
// menu items that open the white dropdown (a symbol per row) instead of the plain
// small list (desktop only)
const DROPS = { SERVICES: SERVICES_DROP, PROJECTS: PROJECTS_DROP }
// phone menu words in normal case: "ENGINEERING" → "Engineering"
const titleCase = (s) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())

export default function Header() {
  const { scrollY } = useScroll()
  const { pathname } = useLocation()
  const [solid, setSolid] = useState(() => typeof window !== 'undefined' && window.scrollY > 0)
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState(false) // mobile menu
  const [drop, setDrop] = useState(null) // open desktop dropdown label
  const [sub, setSub] = useState(null) // open mobile sub-list label

  // hide on scrolling down, show on scrolling up — but only after a real move in
  // one direction (a finger on a phone makes tiny back-and-forth moves that used
  // to flip it many times a second, jerking the bar and anything pinned under it)
  const anchor = useRef(0)
  useMotionValueEvent(scrollY, 'change', (y) => {
    setSolid(y > 0) // blue from the first scroll; see-through only at the very top
    if (open || y <= 700) {
      setHidden(false)
      anchor.current = y
      return
    }
    const moved = y - anchor.current
    if (moved > 12) {
      setHidden(true)
      anchor.current = y
    } else if (moved < -12) {
      setHidden(false)
      anchor.current = y
    } else if ((hidden && moved > 0) || (!hidden && moved < 0)) {
      anchor.current = y // keep measuring from the furthest point in this direction
    }
  })
  // tell the page whether the bar is up (a bar pinned under it follows it)
  useEffect(() => {
    document.documentElement.toggleAttribute('data-nav-hidden', hidden)
  }, [hidden])

  // close everything when the route changes
  useEffect(() => {
    setOpen(false)
    setDrop(null)
    setSub(null)
  }, [pathname])

  // lock page scroll behind the mobile menu
  useEffect(() => {
    const lenis = getLenis()
    if (open) lenis?.stop()
    else lenis?.start()
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setDrop(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Every page: a flat, clear bar at the very top, the navy pill from the first
  // scroll (asked for, 2026-12-02: inner pages used to show the pill at once)
  const isSolid = solid || open
  // pages whose top is light (cream / pale photo): the clear bar uses navy words there
  const lightTop = !isSolid && LIGHT_TOP.includes(pathname)

  return (
    <>
      <motion.header
        className={`header ${isSolid ? 'is-solid' : ''}${lightTop ? ' is-light' : ''}`}
        animate={{ y: hidden ? '-100%' : '0%' }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className="frame header-bar">
          <Link to="/" className="brand" aria-label={`${BRAND} (${BRAND_ONE_WORD}) — home`}>
            <BrandLogo width={46} />
            <span className="brand-text">
              <span className="brand-name">{BRAND}</span>
              <span className="brand-tag">{TAGLINE}</span>
            </span>
          </Link>

          <nav className="nav" aria-label="Primary">
            <ul>
              {NAV.map((item) => (
                <li
                  key={item.label}
                  className="nav-item"
                  onMouseEnter={() => item.children && setDrop(item.label)}
                  onMouseLeave={() => setDrop(null)}
                >
                  <NavLink to={item.to} end={item.to === '/'} className="nav-link">
                    {titleCase(item.label)}
                    {item.to === '/contact' && <ArrowRight size={16} aria-hidden="true" />}
                  </NavLink>
                  {item.children && (
                    <>
                      <button
                        type="button"
                        className="nav-caret"
                        aria-expanded={drop === item.label}
                        aria-label={`${item.label} menu`}
                        onClick={() => setDrop((d) => (d === item.label ? null : item.label))}
                      >
                        <ChevronDown size={14} />
                      </button>
                      <AnimatePresence>
                        {drop === item.label && DROPS[item.label] ? (
                          <NavDrop key={item.label} items={DROPS[item.label]} onClose={() => setDrop(null)} />
                        ) : drop === item.label && (
                          <motion.ul
                            className="nav-drop"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            transition={{ duration: 0.28, ease: EASE }}
                          >
                            {item.children.map((c) => (
                              <li key={c.label}>
                                <Link to={c.to} onClick={() => setDrop(null)}>
                                  {c.label}
                                </Link>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            className="burger"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mobile-menu"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="frame mobile-list" data-lenis-prevent>
              {NAV.map((item, i) => (
                <motion.li
                  key={item.label}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 + i * 0.045, duration: 0.55, ease: EASE }}
                >
                  <div className="mobile-row">
                    <NavLink to={item.to} end={item.to === '/'} className="mobile-link" onClick={() => setOpen(false)}>
                      {titleCase(item.label)}
                    </NavLink>
                    {item.children && (
                      <button
                        type="button"
                        className={`mobile-caret ${sub === item.label ? 'is-open' : ''}`}
                        aria-expanded={sub === item.label}
                        aria-label={`${item.label} menu`}
                        onClick={() => setSub((s) => (s === item.label ? null : item.label))}
                      >
                        <ChevronDown size={22} />
                      </button>
                    )}
                  </div>
                  <AnimatePresence initial={false}>
                    {item.children && sub === item.label && (
                      <motion.ul
                        className="mobile-sub"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: EASE }}
                      >
                        {item.children.map((c) => (
                          <li key={c.label}>
                            <Link to={c.to} onClick={() => setOpen(false)}>
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </motion.li>
              ))}
            </ul>
            {/* call or email straight from the menu */}
            <div className="frame mobile-contact">
              <a href={`tel:${FOOTER.phones[0].replace(/\s/g, '')}`} className="mobile-act is-call">
                <Phone size={17} aria-hidden="true" />
                <span>Call us</span>
              </a>
              <a href={`mailto:${FOOTER.email}`} className="mobile-act">
                <Mail size={17} aria-hidden="true" />
                <span>Email us</span>
              </a>
            </div>
            <p className="frame mobile-foot">{TAGLINE}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
