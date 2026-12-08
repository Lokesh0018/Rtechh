import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import ProjectsBoard, { ALLOYS, STATUS } from '../sections/projects/ProjectsBoard.jsx'
import PageHero from '../components/shared/PageHero.jsx'
import { LOCATIONS, PROJECTS } from '../data/projects.js'
import usePageTitle from '../hooks/usePageTitle.js'
import { useCallback } from 'react'
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import ProjectModal from '../sections/projects/ProjectModal.jsx'
import { groupOf } from '../sections/projects/ProjectsGrid.jsx'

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

const clientName = (c) => String(c).replace(/^M\/s\.?\s*/i, '').toLowerCase().replace(/(^|[\s/(&.-])(\w)/g, (m, a, b) => a + b.toUpperCase())

export default function ProjectsPage() {
  // a menu link can open a filtered list (?status=…, ?alloy=…, ?q=…)
  const [params, setParams] = useSearchParams()
  const status = STATUS.some((s) => s.id === params.get('status')) ? params.get('status') : 'all'
  const alloy = ALLOYS.some((a) => a.id === params.get('alloy')) ? params.get('alloy') : 'all'
  const q = params.get('q') || ''
  // clear every filter
  const reset = () => setParams({}, { replace: true, preventScrollReset: true })

  // one project in a window over the page (?project=…; in place of the separate
  // project page): previous / next move through the projects under the same heading
  const navigate = useNavigate()
  const location = useLocation()
  // the project comes from ?project=… (a card on this page) or from the project's own
  // address /projects/<id>/ (search results, shared links)
  const { id: pathId } = useParams()
  const open = PROJECTS.find((p) => p.id === (params.get('project') || pathId)) || null
  // on a project's own address the tab shows that project (as its page's title)
  usePageTitle(open && pathId && !params.get('project') ? `${clientName(open.client)} — ${open.capacity} ${open.product || ''} Project`.replace(/\s+Project$/, ' Project') : 'Projects')
  const siblings = open ? PROJECTS.filter((p) => groupOf(p) === groupOf(open)) : []
  const withProject = (id) => {
    const next = new URLSearchParams(params)
    if (id) next.set('project', id)
    else next.delete('project')
    return next
  }
  const closeProject = useCallback(() => {
    // opened from a card: step back (so the back button and × agree); else just drop it
    if (location.state?.fromCard) navigate(-1)
    else if (pathId) navigate('/projects', { replace: true })
    else setParams(withProject(null), { replace: true, preventScrollReset: true })
  }, [location.state, navigate, params, pathId]) // eslint-disable-line react-hooks/exhaustive-deps
  const goProject = useCallback(
    (id) =>
      pathId && !params.get('project')
        ? navigate(`/projects/${id}/`, { replace: true, preventScrollReset: true })
        : setParams(withProject(id), { replace: true, preventScrollReset: true, state: location.state }),
    [params, location.state, pathId], // eslint-disable-line react-hooks/exhaustive-deps
  )

  return (
    <div className="pg pg-projects">
      {/* the same header as the Services page (2026-12-04, asked for): the plant
          photo shown clearly across the whole header, the words, buttons and the
          figure on the left */}
      <PageHero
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

      <ProjectModal project={open} list={siblings} onClose={closeProject} onGo={goProject} />

      <EnquiryBand secondary={{ label: 'EXPLORE OUR CAPABILITIES', to: '/services' }} />
    </div>
  )
}
