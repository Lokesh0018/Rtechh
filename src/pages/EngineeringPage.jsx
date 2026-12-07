import { Factory, Gauge, PencilRuler, ShieldCheck } from 'lucide-react'
import EngineeringDesign3D from '../sections/engineering/EngineeringDesign3D.jsx'
import { EngineeringPillars } from '../sections/engineering/EngineeringPillars.jsx'
import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import PageHero from '../components/shared/PageHero.jsx'
import { ServiceProcess } from '../sections/services/ServiceSections.jsx'
import { ENGINEERING_PAGE as E } from '../data/pages.js'
import usePageTitle from '../hooks/usePageTitle.js'

/* "MULTIDISCIPLINARY TECHNICAL CAPABILITIES" → "Multidisciplinary Technical
   Capabilities" (same words, read more easily as a section heading) */
const titleCase = (s) =>
  s
    .toLowerCase()
    .replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase())

/* Engineering page, kept simple like the other pages: the shared photo hero (like
   Services and Projects), the six disciplines as photo cards, the four-stage
   workflow as numbered steps, and the closing band. (The rotating hero photos, the
   figures row, the tabbed pillars and the drawing viewer were removed.) */
// an icon per figure: plants engineered, capacity range, compliance, drawings
const STAT_ICONS = [Factory, Gauge, ShieldCheck, PencilRuler]
// "SAF PLANTS ENGINEERED" → "SAF plants engineered"; "IS / ASTM / DIN COMPLIANT" → "IS / ASTM / DIN compliant"
const sentence = (t) => {
  const s = t.toLowerCase().replace(/\b(saf|mva|cad|is|astm|din)\b/g, (m) => m.toUpperCase())
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export default function EngineeringPage() {
  usePageTitle('Engineering')
  const hero = E.heroShots.find((s) => /STRUCTURE/.test(s.tag)) || E.heroShots[0]
  return (
    <div className="pg pg-eng">
      {/* the same header as the Services and Projects pages (2026-12-04, asked for:
          improve the design): the client's HD photo of the two furnaces shown clearly
          across the whole header (the upright furnace photo on phones), the label,
          heading, line and two buttons on the left, the four figures as frosted cards
          that count up; a slow zoom on the photo and corner marks like Projects.
          (Before: the shared ServiceHeroWide header.) */}
      <PageHero
        variant="engineering"
        label={titleCase(E.eyebrow)}
        title="R TECHH Engineering"
        accent="Capability"
        intro={E.intro}
        image="/images/engineering/furnace-structure-twin-hd.webp"
        imagePhone="/images/engineering/furnace-structure-bright.webp"
        imageAlt={hero.title}
        focus="50% 58%"
        focusPhone="50% 62%"
        stats={E.stats.map((st, k) => ({ Icon: STAT_ICONS[k] || Factory, value: st.value.replace(/\s*-\s*/, '-'), label: sentence(st.label) }))}
        primary="Explore Capabilities"
        listId="eng-capabilities"
        secondary={{ label: 'Discuss Your Project', to: '/contact' }}
      />
      <EngineeringPillars pillars={{ ...E.pillars, title: titleCase(E.pillars.title) }} />
      {/* R TECHH's own 3D CAD models (renders from the client) */}
      <EngineeringDesign3D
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
