import About from '../sections/home/About.jsx'
import Cta from '../sections/home/Cta.jsx'
import Gallery from '../sections/home/Gallery.jsx'
import Hero from '../sections/home/Hero.jsx'
import Lifecycle from '../sections/home/Lifecycle.jsx'
import Metrics from '../sections/home/Metrics.jsx'
import Process from '../sections/home/Process.jsx'
import Products from '../sections/home/Products.jsx'
import Projects from '../sections/home/Projects.jsx'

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
