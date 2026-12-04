import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Design3D from '../sections/engineering/Design3D.jsx'
import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import Lightbox from '../components/ui/Lightbox.jsx'
import ServiceHeroWide from '../components/shared/ServiceHeroWide.jsx'
import { Label, Reveal, RevealImage } from '../components/ui/Reveal.jsx'
import ServiceDetailHero from '../sections/services/ServiceDetailHero.jsx'
import { ServiceDeliver, ServiceFeatures, ServiceProcess, ServiceShowcase } from '../sections/services/ServiceSections.jsx'
import SplitHeading from '../components/ui/SplitHeading.jsx'
import { findService } from '../data/related.js'
import usePageTitle from '../hooks/usePageTitle.js'
import NotFound from './NotFound.jsx'

// Every service and capability page uses the site's one page header like the About
// page (asked for, 2026-11-23): the photo fills the whole header behind the words
// under a soft dark shade; breadcrumb, orange label and highlighted word, the
// figures in one row. (The framed form — photo in a frame beside the words — is
// still in ServiceHeroWide as `framed` if wanted back.) Per page: `compact` a lower header with a smaller heading (long
// titles), `focus` places the photo, `trimBottom` cuts a strip off its bottom.
// (The earlier variants — ServiceHero, ServiceHeroNavy, PageHero — are still in
// components/ if they're wanted back.)
const HERO = {
  'ferro-alloy-design-engineering': { compact: true },
  'heavy-steel-fabrication-erection': { compact: true },
  // the client's HD photo of the fabrication yard (plates, flanges, a shell)
  'heavy-equipment-fabrication-supply-vizag': { compact: true, focus: '50% 50%' },
  'ferro-alloy-epc-contracts': { focus: '50% 40%' },
  'om-services': { compact: true },
  'project-management-services': { compact: true, focus: '50% 60%' },
}

// the second photo in each service's header: on the right, behind the slanted white
// line, like the Services page (asked for, 2026-12-02). Each is a photo that service's
// own page already shows further down, different from its main header photo.
const SIDE = {
  'ferro-alloy-design-engineering': { src: '/images/ferro-alloy/saf-furnace-plant-structure-hd.webp', focus: '50% 55%' },
  'heavy-steel-fabrication-erection': { src: '/images/industry/sinter-plant-crane-hd.webp', focus: '50% 50%' },
  'heavy-equipment-fabrication-supply-vizag': { src: '/images/ferro-alloy/plate-rolling-furnace-shell-hd.webp', focus: '62% 50%' },
  'ferro-alloy-epc-contracts': { src: '/images/industry/fecr-smelting-plant-hd.webp', focus: '62% 50%' },
  'briquetting-plants': { src: '/images/briquetting/high-pressure-roller-press-hd.jpg', focus: '55% 55%' },
  'sintering-plants': { src: '/images/sintering/sinter-pellet-conveyor-hd.jpg', focus: '50% 50%' },
  'metal-recovery-plant': { src: '/images/metal-recovery/slag-crushing-conveyor-circuit-hd.jpg', focus: '62% 50%' },
  'om-services': { src: '/images/industry/saf-furnace-tapping-hd.webp', focus: '50% 42%' },
  // (a site photo, not the second office photo: cut to the tall panel that one showed
  // only a close-up of a face)
  'project-management-services': { src: '/images/industry/saf-structural-erection-hd.webp', focus: '50% 50%' },
}

// what each second photo shows (its alt text and the small label on it)
const SIDE_ALT = {
  'ferro-alloy-design-engineering': 'SAF furnace plant structure',
  'heavy-steel-fabrication-erection': 'Plant steel erection with crane',
  'heavy-equipment-fabrication-supply-vizag': 'Furnace shell plate rolling',
  'ferro-alloy-epc-contracts': 'FeCr smelting plant',
  'briquetting-plants': 'High-pressure roller press',
  'sintering-plants': 'Sinter pellet conveyor',
  'metal-recovery-plant': 'Slag crushing & conveyor circuit',
  'om-services': 'Furnace tapping into the ladle',
  'project-management-services': 'Structural erection on site',
}

/* Full service page (9 services with complete source content). */
function ServiceView({ s }) {
  const [box, setBox] = useState(null)
  const photos = s.gallery?.items || []
  const h = HERO[s.slug] || {}
  return (
    <div className="pg pg-sd">
      {/* the service's own header (2026-12-04): words on the left, its two photos
          as an overlapping pair on the right (asked for: two images in the header) */}
      <ServiceDetailHero
        tag={s.tag}
        title={s.title}
        crumb={s.cardTitle}
        intro={s.intro}
        stats={s.stats}
        main={{ src: s.heroImage, alt: s.title, focus: h.focus }}
        second={SIDE[s.slug] && { ...SIDE[s.slug], alt: SIDE_ALT[s.slug] || s.title, label: SIDE_ALT[s.slug] }}
      />

      <ServiceDeliver s={s} />
      <ServiceFeatures features={s.features} />
      {s.process && <ServiceProcess process={s.process} />}

      {photos.length > 0 && (
        <>
          <ServiceShowcase gallery={s.gallery} onOpen={setBox} lightboxOpen={box !== null} />
          <Lightbox items={photos.map((p) => ({ src: p.src, alt: p.alt, title: p.title, tag: p.tag, text: p.desc }))} index={box} onChange={setBox} />
        </>
      )}

      <EnquiryBand title={s.cta.title} text={s.cta.text} secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}

/* Core capability page (11 capabilities; source gives a summary and, for most, a longer description). */
function CapabilityView({ c }) {
  return (
    <div className="pg pg-sd">
      <ServiceHeroWide
        short
        orange
        compact={c.title.length > 26}
        eyebrow={c.category.toUpperCase()}
        title={c.title}
        intro={c.summary}
        image={c.images[0]}
        imageAlt={c.title}
        crumbs={[{ label: 'SERVICES', to: '/services' }, { label: c.title.toUpperCase() }]}
      />
      <section className="sd-main">
        <div className="frame sd-cap-grid">
          <div>
            <Link to="/services" className="sd-back">
              <ArrowLeft size={16} aria-hidden="true" /> Back to All Capabilities
            </Link>
            <Label>CAPABILITY</Label>
            <SplitHeading text={c.title} className="pg-title" accentLast={1} />
            <Reveal as="p" className="sd-body sd-body-lg">
              {c.description || c.summary}
            </Reveal>
          </div>
          <RevealImage src={c.images[1]} alt={c.title} className="sd-cap-img" />
        </div>
      </section>
      {/* R TECHH's own 3D CAD models, on the capabilities they belong to */}
      {c.renders?.length > 0 && <Design3D ids={c.renders} text={c.rendersText} cols={c.renders.length % 4 === 0 ? 4 : 3} />}
      <EnquiryBand title={`Ready to Start Your ${c.title} Project?`} text="Consult our senior technical engineers for plant design, equipment sizing, or turnkey proposal execution." secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}

export default function ServiceDetail() {
  const { slug } = useParams()
  const item = findService(slug)
  usePageTitle(item ? item.cardTitle || item.title : 'Not found')
  if (!item) return <NotFound />
  return item.kind === 'service' ? <ServiceView key={slug} s={item} /> : <CapabilityView key={slug} c={item} />
}
