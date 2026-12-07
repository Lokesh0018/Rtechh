import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import { COUNTRY_CODE } from '../data/countries.js'
import { LOCATIONS } from '../data/projects.js'
import usePageTitle from '../hooks/usePageTitle.js'
import GlobalFootprint from '../sections/global/GlobalFootprint.jsx'
import PageHero from '../components/shared/PageHero.jsx'
import './GlobalPage.css'

/* Global page: the shared page header over the office-wall picture, then where we
   work — a dotted map with routes from the head office, the countries as tabs and
   each country's key projects (2026-12-05, asked for: in place of the 3D Earth,
   which was removed) — and the closing band. */
export default function GlobalPage() {
  usePageTitle('Global')
  return (
    <div className="pg pg-global">
      {/* ------------------------------------------------------------ header */}
      {/* (2026-12-05, asked for: styled like the other pages, with the office-wall
          picture behind it) the same header as the Services, Projects and
          Engineering pages: label, heading, line, two buttons and the countries as
          a card with their flags, over the office-wall picture with its printed
          words taken off the marble. (Before: the picture with the words in it,
          global-hero-desktop / -mobile.webp, removed 2026-12-05; in git history.) */}
      <PageHero
        variant="projects"
        label="International footprint"
        title="Global Project"
        accent="Presence"
        intro={`Ferro alloy and furnace projects for clients in ${LOCATIONS.length} countries, delivered from our base in Visakhapatnam, India.`}
        // 2200 px for laptops (145 KB); phones only show the plain marble on the left,
        // so they get that part alone (31 KB). Full-size master: in the git history (archive/images/global/global-hero-clean.webp)
        image="/images/global/global-hero-wide.webp"
        imagePhone="/images/global/global-hero-phone.webp"
        // phones: the gold name and the world map at the centre, on the marble
        phoneArt="/images/global/global-hero-map-phone.webp"
        imageAlt="R TECHH Prowess Private Limited — a world map on the head office wall"
        focus="60% 42%"
        focusPhone="50% 50%"
        stats={[]}
        places={LOCATIONS.map((l) => ({ name: l.country.replace(/ \(Dubai\)$/, ''), flag: (COUNTRY_CODE[l.country] || '').toLowerCase() }))}
        primary="Where We Work"
        listId="global-footprint"
        scrollOffset={0}
        secondary={{ label: 'View Projects', to: '/projects' }}
      />

      <GlobalFootprint id="global-footprint" locations={LOCATIONS} />

      <EnquiryBand secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}
