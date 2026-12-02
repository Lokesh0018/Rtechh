import { ArrowRight } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Design3D from '../sections/engineering/Design3D.jsx'
import { EngineeringPillars } from '../sections/engineering/EngineeringSimple.jsx'
import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import ServiceHeroWide from '../components/shared/ServiceHeroWide.jsx'
import { ServiceProcess } from '../sections/services/ServiceSections.jsx'
import { ENGINEERING_PAGE as E } from '../data/pages.js'
import usePageTitle from '../hooks/usePageTitle.js'

/* "MULTIDISCIPLINARY TECHNICAL CAPABILITIES" → "Multidisciplinary Technical
   Capabilities" (same words, read more easily as a section heading) */
const titleCase = (s) =>
  s
    .toLowerCase()
    .replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase())

/* Engineering page, kept simple like the other pages: a photo hero with just the
   heading and description, the six disciplines as photo cards, the four-stage
   workflow as numbered steps, and the closing band. (The rotating hero photos, the
   figures row, the tabbed pillars and the drawing viewer were removed.) */
export default function EngineeringPage() {
  usePageTitle('Engineering')
  const hero = E.heroShots.find((s) => /STRUCTURE/.test(s.tag)) || E.heroShots[0]
  // an upright screen (phones, upright tablets) gets the upright photo
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 899px)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 899px)')
    const sync = () => setPhone(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return (
    <div className="pg pg-eng">
      {/* only what's needed: breadcrumb, heading and its one description (the small
          label and the row of figures were removed) */}
      {/* asked for (2026-11-23, from the user's reference picture): the plant photo
          across the whole header, a dark see-through shade on the left only, the
          words on it — breadcrumb, a short orange line, "R TECHH ENGINEERING /
          CAPABILITY", the line and two buttons — the furnace on the right.
          The background is the client's HD furnace photo beside its mirror image
          (the photo is upright; the mirrored half lies under the shade), a stand-in
          until the user's own wide photo is saved — then only `image` changes.
          (Before: backups/engineering-hero-2026-11-23.) */}
      <ServiceHeroWide
        orange
        light
        title={E.title}
        // "R" in blue and "TECHH" in orange, like the logo; the rest white (asked for)
        heading={
          <>
            <span className="swh-blue">R</span> <span>TECHH</span> ENGINEERING
            <br />
            CAPABILITY
          </>
        }
        intro={E.intro}
        crumbs={[{ label: 'ENGINEERING' }]}
        // phones (asked for, 2026-11-25: the background was not right there — the wide
        // picture was cut to its middle, where the photo meets its mirror image, and
        // no furnace showed): the upright furnace photo itself, which fits an upright
        // screen whole
        // laptops (2026-12-02): the user's own HD photo of the two furnaces in the blue
        // structure, in place of furnace-structure-wide.webp (the stand-in made here)
        image={phone ? '/images/engineering/furnace-structure-bright.jpg' : '/images/engineering/furnace-structure-twin-hd.jpg'}
        imageAlt={hero.title}
        focus={phone ? '50% 62%' : '50% 58%'}
      >
        {/* two plain actions under the description, so the words fill the height of
            the photo beside them (asked for: no empty space under the text) */}
        <div className="swh-actions">
          <Link to="/contact" className="swh-btn is-solid">
            Discuss Your Project <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/projects" className="swh-btn is-line">
            View Our Projects
          </Link>
        </div>
      </ServiceHeroWide>
      <EngineeringPillars pillars={{ ...E.pillars, title: titleCase(E.pillars.title) }} />
      {/* R TECHH's own 3D CAD models (renders from the client) */}
      <Design3D
        ids={['assembly', 'power', 'elevation', 'electrodes', 'roof', 'top', 'holders', 'building']}
        text="Furnaces, electrode systems and plant structures, modelled in 3D by our design team before anything is built."
      />
      <ServiceProcess
        process={{
          badge: E.workflow.label,
          title: titleCase(E.workflow.title),
          steps: E.workflow.stages.map((s) => ({ title: s.title, text: s.text })),
        }}
      />
      {/* asked for (2026-11-25): "Discuss Project" and "View Projects" on every page */}
      <EnquiryBand secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}
