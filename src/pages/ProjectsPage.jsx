import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import ProjectsBoard, { ALLOYS, STATUS } from '../sections/projects/ProjectsBoard.jsx'
import ServicesHero from '../sections/services/ServicesHero.jsx'
import { LOCATIONS, PROJECTS } from '../data/projects.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { useSearchParams } from 'react-router-dom'

// flag file per country (public/images/flags)
const FLAG = {
  India: 'in',
  Oman: 'om',
  Zambia: 'zm',
  'United Arab Emirates (Dubai)': 'ae',
  Bhutan: 'bt',
  Bangladesh: 'bd',
  Georgia: 'ge',
  Egypt: 'eg',
}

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
      {/* the same header as the Services page (2026-12-04, asked for): the plant
          photo shown clearly across the whole header, the words, buttons and the
          figure on the left */}
      <ServicesHero
        label="Proven Portfolio"
        title="Project"
        accent="Experience"
        intro="Ferro Alloy and Submerged Electric Arc Furnace projects across India and international markets — design, consultancy, equipment supply, execution and complete EPC."
        // a plant's steel structure going up (its own photo: none of the project cards')
        image="/images/industry/sinter-plant-crane-hd.webp"
        imageAlt="Plant steel structure under erection with a mobile crane"
        focus="55% 45%"
        // only the countries (project records, commissioned and ongoing were removed: asked for)
        // the countries as a card with their flags
        stats={[]}
        places={[...new Set(LOCATIONS.map((l) => l.country))].map((name) => ({ name: name.replace(/ \(Dubai\)$/, ''), flag: FLAG[name] }))}
        variant="projects"
        primary="View Projects"
        listId="project-register"
        scrollOffset={0}
      />

      <ProjectsBoard projects={PROJECTS} status={status} alloy={alloy} q={q} reset={reset} />

      <EnquiryBand secondary={{ label: 'EXPLORE OUR CAPABILITIES', to: '/services' }} />
    </div>
  )
}
