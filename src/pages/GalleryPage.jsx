import EnquiryBand from '../components/shared/EnquiryBand.jsx'
import GalleryShowcase from '../sections/gallery/GalleryShowcase.jsx'
import { GALLERY_PAGE as G } from '../data/pages.js'
import usePageTitle from '../hooks/usePageTitle.js'

/* Gallery page (2026-12-04, redesigned completely): a navy header one screen tall,
   a filter bar held under the navbar over a mixed grid of the photos (each opens in
   the photo viewer), and the closing band. (The site video was removed: asked for.)
   (Before: GalleryBento.jsx and GallerySections.jsx, still in sections/gallery.) */
export default function GalleryPage() {
  usePageTitle('Gallery')
  return (
    <div className="pg pg-gallery">
      <GalleryShowcase page={G} />
      <EnquiryBand secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
    </div>
  )
}
