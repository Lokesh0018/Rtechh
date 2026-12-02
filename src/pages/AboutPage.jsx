import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import AboutPhilosophy from '../sections/about/AboutPhilosophy.jsx'
import AboutPositioning from '../sections/about/AboutPositioning.jsx'
import AboutTeam from '../sections/about/AboutTeam.jsx'
import AboutTimeline from '../sections/about/AboutTimeline.jsx'
import AboutWorkshop from '../sections/about/AboutWorkshop.jsx'
import ServiceHeroWide from '../components/shared/ServiceHeroWide.jsx'
import { TEAM, WORKSHOP } from '../data/company.js'
import { ABOUT_PAGE as A } from '../data/pages.js'
import usePageTitle from '../hooks/usePageTitle.js'

export default function AboutPage() {
  usePageTitle('About')
  return (
    <div className="pg pg-about">
      {/* the site's one page header (the Services page style). The earlier About
          header — engineers photo placed beside the words, Get in Touch and Watch
          Video — is still in components/AboutHero.jsx if it's wanted back. */}
      <ServiceHeroWide
        short
        orange
        eyebrow={A.eyebrow}
        title={A.title}
        // "ABOUT" white, "R" in blue and "TECHH" in orange, like the logo (asked for)
        heading={
          <>
            ABOUT <span className="swh-blue">R</span> <span>TECHH</span>
          </>
        }
        intro={A.intro}
        crumbs={[{ label: 'ABOUT' }]}
        image={A.heroImage}
        imageAlt={A.heroAlt}
        focus="50% 60%"
        stats={[
          { value: '2011', label: 'FOUNDED · VISAKHAPATNAM' },
          { value: '20+', label: 'YEARS OF EXPERTISE' },
          { value: '2.6-51 MVA', label: 'SAF DESIGN RANGE' },
        ]}
      />

      {/* positioning — lead statement, credentials, photo and key-highlight spec tiles */}
      <AboutPositioning positioning={A.positioning} highlights={A.highlights} />

      {/* legacy — molten pour timeline */}
      <AboutTimeline legacy={A.legacy} />

      {/* leadership + departments — living org chart */}
      <AboutTeam leadership={A.leadership} team={TEAM} />

      {/* workshop — interactive equipment register */}
      <AboutWorkshop workshop={WORKSHOP} image="/images/industry/workshop-plate-rolling-cnc.jpg" imageAlt="CNC-cut heavy plate in the workshop" />

      {/* philosophy — Think Ferro / Think Future */}
      <AboutPhilosophy philosophy={A.philosophy} />

      <EnquiryBand secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}
