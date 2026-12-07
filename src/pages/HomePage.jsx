import HomeAbout from '../sections/home/HomeAbout.jsx'
import HomeCta from '../sections/home/HomeCta.jsx'
import HomeGallery from '../sections/home/HomeGallery.jsx'
import HomeHero from '../sections/home/HomeHero.jsx'
import HomeLifecycle from '../sections/home/HomeLifecycle.jsx'
import HomeMetrics from '../sections/home/HomeMetrics.jsx'
import HomeProcess from '../sections/home/HomeProcess.jsx'
import HomeProducts from '../sections/home/HomeProducts.jsx'
import HomeProjects from '../sections/home/HomeProjects.jsx'

/* Home page. The technical metrics sit just before the featured projects, so the
   experience figures lead into the project portfolio. */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <HomeAbout />
      <HomeProcess />
      <HomeLifecycle />
      <HomeProducts />
      <HomeMetrics />
      <HomeProjects />
      <HomeGallery />
      <HomeCta />
    </>
  )
}
