import { AnimatePresence, m as motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EASE } from '../../components/ui/Reveal.jsx'
import './AboutWorkshop.css'
import { rsp } from '../../components/ui/Img.jsx'

/* About — workshop & fabrication capability, laid out like a showcase card: the
   category tabs as pills in a white rounded bar (the chosen one solid navy), then one
   white card like a spec sheet — the category's machines as a list on the left (their
   names only: the Qty column was removed, asked for), a large photograph on the right.
   (No names under or on the photo: the credits the licences ask for are folded away
   under a small "Image credits" link at the foot of the list.)
   It moves on by itself — no clicking needed: every couple of seconds the next
   machine's row turns navy and its photograph shows, then the next category, round
   and round; a thin orange line fills along the shown row until the next one comes.
   It runs only while on screen, and keeps going when the card is pointed at.
   Clicking a tab or a machine still works: it stays on that choice for a few
   seconds, then carries on by itself. Apart from R TECHH's own 25mm plate rolling photograph, these
   are free-licence real photographs from Wikimedia Commons of the same kind of
   machine, so they carry a small "Representative image" tag; their credits are in
   the "Image credits" list.
   Every name, category and count comes from WORKSHOP.equipment, unchanged.
   Earlier versions: backups/workshop_2026-11-13, backups/workshop_2026-11-14. */

const STEP_MS = 2200 // how long each machine stays before the next one comes up by itself
const CHOSEN_MS = 8000 // after a click, how long it stays on that choice before moving on again

// the tabs: the main categories, then everything else under "Other Equipment"
const MAIN = ['Welding', 'Cutting', 'Forming', 'Finishing', 'Material Handling', 'Civil Work']
const TABS = [...MAIN.map((c) => [c, c]), ['Other', 'Other Equipment']]

// machines that have a photograph to show when clicked. These are real photographs (not
// AI) from Wikimedia Commons under free licences: they show the same kind of machine, not
// R TECHH's own, so they carry a "Representative image" tag, and the credit each licence
// asks for is listed under "Image credits" at the foot of the list (not on the photo).
// (2026-12-04) all photos are WebP, sharpened; Hydra, AJAX mixer and steel shuttering
// photos supplied by the user (product shots on white use `whole`).
const C = 'https://commons.wikimedia.org/wiki/File:'
const PHOTOS = {
  // the user's own photo of a welding machine (2026-12-02), in place of the Wikimedia one
  '400 AMP Welding Machine': { src: '/images/equipment/welding-400-amp-hd.webp', whole: 1.16 },
  '600 AMP Welding Machine': { src: '/images/equipment/welding-600-amp.webp', author: 'Judgefloro', license: 'CC0', url: `${C}0277Welders_with_welding_machines_and_equipment_at_work_in_Bustos_Bulacan_04.jpg` },
  // the user's own photo of a MIG welding machine (2026-12-02), in place of the Wikimedia one
  'MIG Welding Machine': { src: '/images/equipment/mig-welding-hd.webp', whole: 1 },
  'SAW Welding Machine (Submerged Arc)': { src: '/images/equipment/saw-welding.webp', author: 'NearEMPTiness', license: 'CC BY-SA 3.0', url: `${C}Submerged_Arc_Welding.JPG` },
  // asked for (2026-12-02: "ee photo ravataledhu"): the site's own older picture of a
  // track-mounted gas cutter; it had no photo before
  'Pug Cutting Machine': { src: '/images/workshop/pug-cutting.webp' },
  'CNC Cutting Machine': { src: '/images/equipment/cnc-cutting.webp', author: 'Devaes at English Wikipedia', license: 'CC BY-SA 3.0', url: `${C}Cnc_plasma_cutting.jpg` },
  'Plasma Cutting Machine': { src: '/images/equipment/plasma-cutting.webp', author: 'Steve Brown Photography', license: 'CC BY-SA 3.0', url: `${C}Retro_Systems_Plasma_Cutting_Machine.jpg` },
  'Cutting Torch': { src: '/images/equipment/cutting-torch.webp', author: 'Staff Sgt. Elora J. McCutcheon, U.S. Air Force', license: 'Public domain', url: `${C}Senior_Airman_Samson_Charles,_341st_Civil_Engineer_Squadron_structural_journeyman,_cuts_a_section_of_a_metal_support_beam_using_an_oxygen_acetylene_torch_at_Malmstrom_Air_Force_Base.jpg` },
  'Plasma Cutting Torch': { src: '/images/equipment/plasma-cutting-torch.webp', author: 'U.S. Department of Defense', license: 'Public domain', url: `${C}US_Air_Force_(USAF)_Technical_Sergeant_(TSGT)_Jeffrey_Wright,_Aircraft_Metal_Technician,_52nd_Equipment_Maintenance_Squadron_(EMS),_uses_plasma_arc_cutting_torch_to_destroy_a_30mm_g_-_DPLA_-_08156ad581284cc3e5ed4337a5cb0c55.jpeg` },
  'Rolling Machine (12 MM Plate)': { src: '/images/equipment/plate-rolling-12mm.webp', author: 'Quantum Machinery', license: 'CC BY-SA 4.0', url: `${C}Plate_Roll_Machines.jpg` },
  'A.G-7 Grinding Machine': { src: '/images/equipment/angle-grinder-7.webp', author: 'Asurnipal', license: 'CC BY-SA 4.0', url: `${C}Faschina-concrete_angle_grinder-Betontrennschleifen-01ASD.jpg` },
  // the user's own photo of an angle grinder (2026-12-02), in place of the Wikimedia one
  'A.G-5 Grinding Machine': { src: '/images/equipment/angle-grinder-5-hd.webp', whole: 1.3 },
  'A.G-4 Grinding Machine': { src: '/images/equipment/angle-grinder-4.webp', author: '', license: 'CC BY-SA 2.0', url: `${C}AngleGrinder.jpg` },
  'Die Grinding Machine (Pencil)': { src: '/images/equipment/die-grinder.webp', author: 'Sciencefreak109', license: 'CC BY-SA 3.0', url: `${C}Cordless_Rotary_Tool.jpg` },
  // upright photo, filling the frame's full width (no empty sides: asked for,
  // 2026-12-02); `focus` keeps the cab and the arm in view instead of the road
  'JCB with Rock Breaker': { focus: '50% 24%', src: '/images/equipment/jcb-rock-breaker.webp', author: 'Globetrotter19', license: 'CC BY-SA 3.0', url: `${C}JCB_backhoe_loader_with_hydraulic_breaker,_2019_Szigetszentmikl%C3%B3s.jpg` },
  'Hydra (14 MT Heavy Crane)': { src: '/images/equipment/hydra-14mt-crane.webp', whole: 1 },
  'AJAX Self-Loading Mixer': { src: '/images/equipment/ajax-self-loading-mixer.webp', whole: 1 },
  'Steel Shuttering Materials': { src: '/images/equipment/steel-shuttering.webp' },
  'Drum Mixers': { src: '/images/equipment/drum-mixer.webp', author: 'Asurnipal', license: 'CC BY-SA 4.0', url: `${C}Dornbirn-Betonmischer-Diem-03.jpg` },
  'Air Compressor': { src: '/images/equipment/air-compressor.webp', author: 'Michel Rathwell', license: 'CC BY 2.0', url: `${C}Portable_Air_Compressor_Chaudiere_Falls_Gatineau;_Ottawa_(40862447652).jpg` },
  'Power Panel Board (100 / 200 AMP)': { src: '/images/equipment/power-panel.webp', author: 'Loughborough University Library', license: 'CC BY 2.0', url: `${C}Loughborough_University_Library_05_Level_4_August_2012_-_view_of_the_main_electrical_distribution_board_(8345859802).jpg` },
  'Structural Supports / Props / Spans': { src: '/images/equipment/steel-props.webp', author: '', license: 'CC BY 3.0', url: `${C}Slab_Formwork_Tables.JPG` },
  'Heavy Duty Drilling Machines': { src: '/images/equipment/drilling-machine.webp', author: 'LHOON', license: 'CC BY-SA 2.5', url: `${C}Drillpress.jpg` },
  'Tulu Dewatering Pumps': { src: '/images/equipment/dewatering-pump.webp', author: 'U.S. Navy', license: 'Public domain', url: `${C}US_Navy_050913-N-8502J-002_Electrican%27s_Mate_2nd_Class_Robert_Pedersen_and_Electrican%27s_Mate_3rd_Class_Bryan_Davis_assigned_to_the_amphibious_assault_ship_USS_Iwo_Jima_(LHD_7)_replace_fuses_to_an_electrical_submersible_pump.jpg` },
}

const rise = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.75, ease: EASE, delay },
})

export default function AboutWorkshop({ workshop, image, imageAlt }) {
  const reduce = useReducedMotion()
  const items = workshop.equipment
  const groupOf = (e) => (MAIN.includes(e.category) ? e.category : 'Other')
  const tabs = useMemo(
    () => TABS.map(([id, label]) => ({ id, label, n: items.filter((e) => groupOf(e) === id).length })).filter((t) => t.n > 0),
    [items], // eslint-disable-line react-hooks/exhaustive-deps
  )

  // the real workshop photograph (also the photo for the 25 mm rolling machine)
  const workshopPhoto = { src: image, alt: imageAlt, caption: imageAlt, representative: false }
  // every machine has a photo to show: its own, or else the workshop photograph, so
  // the auto-cycle (and its orange line) runs through every row of every tab
  const photoFor = (name) =>
    PHOTOS[name] && name !== 'Rolling Machine (25 MM Plate)'
      ? { ...PHOTOS[name], alt: name, caption: name, representative: true }
      : workshopPhoto
  // a category opens on its first machine
  const firstWithPhoto = (id) => items.find((e) => groupOf(e) === id)?.name || null

  const [tab, setTab] = useState(() => tabs[0]?.id)
  const [sel, setSel] = useState(() => firstWithPhoto(tabs[0]?.id)) // the machine whose photo shows
  const shown = items.filter((e) => groupOf(e) === tab)
  const photo = (sel && photoFor(sel)) || workshopPhoto
  const label = tabs.find((t) => t.id === tab)?.label
  const cardRef = useRef(null)
  const tabsRef = useRef(null)

  // it moves on by itself: the next machine with a photo every couple of seconds, then
  // the next category, round and round — only while the card is on screen. After a
  // click it stays on that choice for a while (hold), then carries on
  const inView = useInView(cardRef, { margin: '-20% 0px -20% 0px' })
  const [hold, setHold] = useState(false)
  const holdTimer = useRef(0)
  const holdAfterClick = () => {
    setHold(true)
    clearTimeout(holdTimer.current)
    holdTimer.current = setTimeout(() => setHold(false), CHOSEN_MS)
  }
  useEffect(() => () => clearTimeout(holdTimer.current), [])
  const auto = !reduce && !hold && inView // moving on by itself right now
  useEffect(() => {
    if (!auto) return
    const t = setTimeout(() => {
      const names = items.filter((e) => groupOf(e) === tab).map((e) => e.name)
      const i = names.indexOf(sel)
      if (i >= 0 && i < names.length - 1) return setSel(names[i + 1])
      const ti = tabs.findIndex((x) => x.id === tab)
      for (let k = 1; k <= tabs.length; k++) {
        const next = tabs[(ti + k) % tabs.length]
        const first = firstWithPhoto(next.id)
        if (first) {
          setTab(next.id)
          setSel(first)
          return
        }
      }
    }, STEP_MS)
    return () => clearTimeout(t)
  }, [tab, sel, auto]) // eslint-disable-line react-hooks/exhaustive-deps

  // on narrow screens the tabs scroll sideways: keep the chosen one in view (sideways
  // only, never moving the page)
  useEffect(() => {
    const row = tabsRef.current
    const el = row?.querySelector('.awk-tab.is-on')
    if (!row || !el || row.scrollWidth <= row.clientWidth) return
    row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [tab, reduce])

  const pick = (id) => {
    setTab(id)
    setSel(firstWithPhoto(id))
    holdAfterClick()
  }
  const show = (name) => {
    setSel(name)
    holdAfterClick()
    // on phones the photo is above the list: bring it into view
    if (window.matchMedia('(max-width: 959px)').matches) cardRef.current?.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <section className="awk" aria-labelledby="awk-h">
      <div className="frame">
        <motion.p className="awk-eyebrow" {...rise(reduce)}>
          OUR INFRASTRUCTURE
        </motion.p>
        <motion.h2 id="awk-h" className="awk-h2" {...rise(reduce, 0.06)}>
          {workshop.title}
        </motion.h2>

        {/* category tabs: pills in a white rounded bar */}
        <motion.div ref={tabsRef} className="awk-tabs" role="group" aria-label="Equipment category" {...rise(reduce, 0.12)}>
          {tabs.map((t) => {
            const on = t.id === tab
            return (
              <button key={t.id} type="button" className={`awk-tab${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => pick(t.id)}>
                {t.label}
              </button>
            )
          })}
        </motion.div>

        {/* one white card like a spec sheet: the chosen category's machines as a list on
            the left (name, then the count on the right), the photo on the right */}
        <motion.div ref={cardRef} className="awk-card" {...rise(reduce, 0.16)}>
          <div className="awk-list-wrap">
            {/* (the Qty column, the count on the right of each machine, was removed:
                asked for) */}
            <p className="awk-list-head" aria-hidden="true">
              <span>Equipment</span>
            </p>
            <ul className="awk-list" aria-label={`${label} equipment`}>
              {shown.map((e) => {
                const on = sel === e.name
                const inner = <span className="awk-row-name">{e.name}</span>
                return (
                  <li key={e.name}>
                    {photoFor(e.name) ? (
                      <button type="button" className={`awk-row is-photo${on ? ' is-on' : ''}`} aria-pressed={on} aria-label={`${e.name}: show photo`} onClick={() => show(e.name)}>
                        {inner}
                        {/* a thin line filling along the row until the next machine comes up */}
                        {on && auto && <span key={`${tab}-${sel}`} className="awk-row-time" aria-hidden="true" style={{ animationDuration: `${STEP_MS}ms` }} />}
                      </button>
                    ) : (
                      <div className="awk-row">{inner}</div>
                    )}
                  </li>
                )
              })}
            </ul>

            {/* (the folded "Image credits" link was removed: asked for; each photo's
                credit is still kept in PHOTOS above) */}
          </div>

          <figure className="awk-photo">
              <AnimatePresence initial={false}>
                <motion.img
                  key={photo.src}
                  {...rsp(photo.src, '(max-width: 899px) 100vw, 50vw')}
                  alt={photo.alt}
                  loading="lazy"
                  // `whole` (a product photo on a white ground): the whole machine shows,
                  // not cropped, as large as the frame's height allows; its white ground
                  // takes the frame's own light tint (multiply), so the frame reads as a
                  // full-length photo panel like the others (asked for, 2026-12-02)
                  // (`whole` is the photo's scale: 1 = the whole picture, more where the
                  // picture has empty white around the machine)
                  // `focus`: which part of a photo the frame keeps in view
                  style={
                    photo.whole
                      ? { objectFit: 'contain', mixBlendMode: 'multiply', scale: photo.whole }
                      : photo.focus
                        ? { objectPosition: photo.focus }
                        : undefined
                  }
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={reduce ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeInOut' }}
                />
              </AnimatePresence>
              {/* (the "Representative image" tag on the photo was removed: asked for) */}
          </figure>
        </motion.div>
      </div>
    </section>
  )
}
