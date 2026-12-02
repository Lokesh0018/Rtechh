import { ArrowLeft, ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import Lightbox from '../components/ui/Lightbox.jsx'
import { ProjectPhotoCard } from '../sections/projects/ProjectsBoard.jsx'
import ServiceHeroWide from '../components/shared/ServiceHeroWide.jsx'
import { PROJECTS } from '../data/projects.js'
import { PROJECT_PHOTOS, projectPhoto, relatedToProject } from '../data/related.js'
import usePageTitle from '../hooks/usePageTitle.js'
import NotFound from './NotFound.jsx'
import './ProjectDetail.css'

/* One project's page, kept simple: the site's page header, then one white sheet —
   the key figures in a row (furnaces, rating, total capacity, product), the project
   details under them, and a row of site photos where there are any — then related
   projects (the same photo cards as the Projects page) and previous / next. */

// "4 × 22.50 MVA" or "1 × 9.0 MVA, 1 × 6.0 MVA" → the figures; other capacities
// ("20 TPH Grinding Mill") are shown as written
function keyFigures(p) {
  const parts = p.capacity.split(',').map((s) => /^(\d+)\s*×\s*([\d.]+)\s*MVA$/i.exec(s.trim()))
  if (parts.length && parts.every(Boolean)) {
    const units = parts.reduce((n, m) => n + Number(m[1]), 0)
    const total = parts.reduce((n, m) => n + Number(m[1]) * Number(m[2]), 0)
    const decimals = Math.max(...parts.map((m) => (m[2].split('.')[1] || '').length))
    const one = parts.length === 1
    return [
      { label: units === 1 ? 'Furnace' : 'Furnaces', value: String(units) },
      { label: one ? 'Rating per furnace' : 'Furnace ratings', value: one ? `${parts[0][2]} MVA` : `${parts.map((m) => m[2]).join(' + ')} MVA` },
      { label: 'Total capacity', value: `${total.toFixed(decimals)} MVA` },
      { label: 'Product', value: p.product },
    ]
  }
  return [
    { label: 'Capacity', value: p.capacity },
    { label: 'Product', value: p.product },
    { label: 'Country', value: p.country },
  ]
}

// the alloy the Projects page can filter by, if this project's product names one
const alloyOf = (product) => (/FeCr/.test(product) ? 'FeCr' : /SiMn/.test(product) ? 'SiMn' : /FeSi/.test(product) ? 'FeSi' : null)
const capital = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const shortName = (client) => client.replace(/^M\/s\.?\s*/i, '')

export default function ProjectDetail() {
  const { id } = useParams()
  const i = PROJECTS.findIndex((p) => p.id === id)
  const p = PROJECTS[i]
  const [box, setBox] = useState(null)
  usePageTitle(p ? shortName(p.client) : 'Not found')
  if (!p) return <NotFound />

  const photos = PROJECT_PHOTOS[p.id] || []
  const cover = projectPhoto(p) // the same photo as the project's card
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length]
  const next = PROJECTS[(i + 1) % PROJECTS.length]
  const alloy = alloyOf(p.product)
  const details = [
    ['Client', p.client],
    ['Scope of work', p.scope],
    ['Location', p.location],
    ['Country', p.country],
    ['Category', p.category],
    ['Status', capital(p.status)],
  ]

  return (
    <div className="pg pg-pd">
      {/* the site's one page header (the Services page style), with the same photo
          as the project's card */}
      <ServiceHeroWide
        short
        orange
        eyebrow={`${p.category.toUpperCase()} PROJECT`}
        title={p.capacity}
        intro={p.client}
        image={cover.src || undefined}
        imageAlt={cover.alt}
        crumbs={[{ label: 'PROJECTS', to: '/projects' }, { label: shortName(p.client) }]}
      >
        <p className="pd2-loc">
          <MapPin size={16} aria-hidden="true" /> {p.location}
        </p>
      </ServiceHeroWide>

      {/* ---------------------------------------------------- the project sheet */}
      <section className="pdx" aria-label="Project overview">
        <div className="frame">
          <div className="pdx-sheet">
            <dl className="pdx-figs">
              {keyFigures(p).map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>

            <div className="pdx-body">
              <div>
                <h2 className="pdx-h">Project details</h2>
                <dl className="pdx-details">
                  {details.map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
                {alloy && (
                  <Link to={`/projects?alloy=${alloy}`} className="pdx-more">
                    More {alloy} projects <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                )}
                {/* the header photo is a free-licence photo of this kind of plant: its credit */}
                {cover.credit && (
                  <p className="pdx-credit">
                    Header photo: representative image ({cover.credit.subject.toLowerCase()}) —{' '}
                    <a href={cover.credit.url} target="_blank" rel="noopener noreferrer">
                      {cover.credit.author}, {cover.credit.license}, Wikimedia Commons
                    </a>
                  </p>
                )}
              </div>

              {photos.length > 0 && (
                <div>
                  <h2 className="pdx-h">Site photos</h2>
                  <ul className="pdx-photos">
                    {photos.map((ph, k) => (
                      <li key={ph.src}>
                        <button type="button" onClick={() => setBox(k)} aria-label={`${ph.title} — open photo`}>
                          <img src={ph.src} alt={ph.title} loading="lazy" />
                        </button>
                        <p>{ph.title}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------ related, previous and next */}
      <section className="pdx-rel" aria-label="Related projects">
        <div className="frame">
          <div className="pdx-rel-head">
            <h2 className="pdx-h">Related projects</h2>
            <Link to="/projects" className="pdx-all">
              All projects <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <ul className="pdx-rel-grid">
            {relatedToProject(p).map((r, k) => (
              <li key={r.id}>
                <ProjectPhotoCard p={r} delay={k * 0.12} />
              </li>
            ))}
          </ul>

          <nav className="pdx-nav" aria-label="Previous and next project">
            <Link to={`/projects/${prev.id}`} className="pdx-nav-link">
              <ArrowLeft size={18} aria-hidden="true" />
              <span>
                <em>Previous project · {prev.capacity}</em>
                {shortName(prev.client)}
              </span>
            </Link>
            <Link to={`/projects/${next.id}`} className="pdx-nav-link is-next">
              <span>
                <em>Next project · {next.capacity}</em>
                {shortName(next.client)}
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </nav>
        </div>
      </section>

      <EnquiryBand secondary={{ label: 'VIEW ALL PROJECTS', to: '/projects' }} />
      <Lightbox items={photos} index={box} onChange={setBox} />
    </div>
  )
}
