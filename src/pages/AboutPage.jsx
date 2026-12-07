import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import AboutHero from '../sections/about/AboutHero.jsx'
import AboutHighlights from '../sections/about/AboutHighlights.jsx'
import AboutPhilosophy from '../sections/about/AboutPhilosophy.jsx'
import AboutPositioning from '../sections/about/AboutPositioning.jsx'
import AboutTeam from '../sections/about/AboutTeam.jsx'
import AboutTimeline from '../sections/about/AboutTimeline.jsx'
import AboutWorkshop from '../sections/about/AboutWorkshop.jsx'
import { TEAM, WORKSHOP } from '../data/company.js'
import { ABOUT_PAGE as A } from '../data/pages.js'
import usePageTitle from '../hooks/usePageTitle.js'

export default function AboutPage() {
  usePageTitle('About')
  return (
    <div className="pg pg-about">
      {/* the About page's own split header (2026-12-02): words on navy, the team
          photo framed beside them, the figures as cards (was the shared photo header) */}
      <AboutHero
        eyebrow={A.eyebrow}
        title={A.title}
        intro={A.intro}
        image={A.heroImage}
        imageAlt={A.heroAlt}
        focus="50% 60%"
        stats={[
          { value: '2026', label: 'FOUNDED' }, // (the city is on the photo's badge)
          { value: '20+', label: 'YEARS OF EXPERTISE' },
          { value: '2.6-51 MVA', label: 'SAF DESIGN RANGE' },
        ]}
      />

      {/* positioning — lead statement, credentials, photo and key-highlight spec tiles */}
      <AboutPositioning positioning={A.positioning} highlights={A.highlights} />

      {/* key highlights — icon cards, flags and products (2026-12-03) */}
      <AboutHighlights highlights={A.highlights} />

      {/* our journey — vertical timeline with a scroll-filled spine (2026-12-03) */}
      <AboutTimeline legacy={A.legacy} />

      {/* leadership + departments — living org chart */}
      <AboutTeam leadership={A.leadership} team={TEAM} />

      {/* workshop — interactive equipment register */}
      <AboutWorkshop workshop={WORKSHOP} image="/images/industry/workshop-plate-rolling-cnc.webp" imageAlt="CNC-cut heavy plate in the workshop" />

      {/* philosophy — Think Ferro / Think Future */}
      <AboutPhilosophy philosophy={A.philosophy} />

      <EnquiryBand secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}
