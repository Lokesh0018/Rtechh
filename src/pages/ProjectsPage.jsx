import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import ProjectsBoard, { ALLOYS, STATUS } from '../sections/projects/ProjectsBoard.jsx'
import ServiceHeroWide from '../components/shared/ServiceHeroWide.jsx'
import { LOCATIONS, PROJECTS } from '../data/projects.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { useSearchParams } from 'react-router-dom'

export default function ProjectsPage() {
  usePageTitle('Projects')
  // a menu link can open a filtered list (?status=…, ?alloy=…, ?q=…)
  const [params, setParams] = useSearchParams()
  const status = STATUS.some((s) => s.id === params.get('status')) ? params.get('status') : 'all'
  const alloy = ALLOYS.some((a) => a.id === params.get('alloy')) ? params.get('alloy') : 'all'
  const q = params.get('q') || ''
  // clear every filter
  const reset = () => setParams({}, { replace: true, preventScrollReset: true })

  return (
    <div className="pg pg-projects">
      {/* simple photo hero: breadcrumb, label, heading, one line, and the portfolio
          figures as a plain row that counts up */}
      <ServiceHeroWide
        short
        orange
        eyebrow="PROVEN PORTFOLIO"
        title="PROJECT EXPERIENCE"
        intro="Ferro Alloy and Submerged Electric Arc Furnace projects across India and international markets — design, consultancy, equipment supply, execution and complete EPC."
        crumbs={[{ label: 'PROJECTS' }]}
        // a plant's steel structure going up (its own photo: not the Services page
        // one, and none of the project cards' photos: asked for), as the whole
        // header's background like the About, Services and Global pages
        image="/images/industry/sinter-plant-crane-hd.jpg"
        imageAlt="Plant steel structure under erection with a mobile crane"
        focus="55% 45%"
        // only the countries (project records, commissioned and ongoing were removed: asked for)
        stats={[{ value: String(new Set(LOCATIONS.map((l) => l.country)).size), label: 'COUNTRIES' }]}
      />

      <ProjectsBoard projects={PROJECTS} status={status} alloy={alloy} q={q} reset={reset} />

      <EnquiryBand secondary={{ label: 'EXPLORE OUR CAPABILITIES', to: '/services' }} />
    </div>
  )
}
