import { useState } from 'react'
import EnquiryBand from '../components/EnquiryBand.jsx'
import GalleryBento from '../components/GalleryBento.jsx'
import { GalleryVideo } from '../components/GallerySections.jsx'
import Lightbox from '../components/Lightbox.jsx'
import { GALLERY_PAGE as G } from '../data/pages.js'
import usePageTitle from '../hooks/usePageTitle.js'

export default function GalleryPage() {
  usePageTitle('Gallery')
  const [box, setBox] = useState(null)

  return (
    <div className="pg pg-gallery">
      {/* (the "Project Gallery" photo header and the "Signature Highlights" section
          with the photo cube were removed on request; the page opens on the gallery.
          GalleryFeatured is still in GallerySections.jsx if it's wanted back) */}
      {/* every photo once, still, in wide and narrow rounded cards (asked for: like
          the example picture, nothing moving, no repeats) */}
      <GalleryBento title={G.gridTitle} text={G.gridText} items={G.items} onOpen={setBox} />
      <GalleryVideo video={G.video} poster="/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_9.32.19_AM.jpeg" />
      <EnquiryBand secondary={{ label: 'VIEW PROJECTS', to: '/projects' }} />
      <Lightbox items={G.items} index={box} onChange={setBox} />
    </div>
  )
}
