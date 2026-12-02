import About from '../sections/About.jsx'
import Cta from '../sections/Cta.jsx'
import Gallery from '../sections/Gallery.jsx'
import Hero from '../sections/Hero.jsx'
import Lifecycle from '../sections/Lifecycle.jsx'
import Metrics from '../sections/Metrics.jsx'
import Process from '../sections/Process.jsx'
import Products from '../sections/Products.jsx'
import Projects from '../sections/Projects.jsx'

/* Home page. The technical metrics sit just before the featured projects, so the
   experience figures lead into the project portfolio. */
export default function Home() {
  return (
    <>
      <Hero />
      <About />
      <Process />
      <Lifecycle />
      <Products />
      <Metrics />
      <Projects />
      <Gallery />
      <Cta />
    </>
  )
}
