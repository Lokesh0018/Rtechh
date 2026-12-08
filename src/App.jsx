import { domAnimation, LazyMotion, m as motion, useReducedMotion } from 'framer-motion'
import { Suspense, lazy, useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/layout/Footer.jsx'
import Header from './components/layout/Header.jsx'
import WhatsAppButton from './components/layout/WhatsAppButton.jsx'
import useLenis, { getLenis } from './hooks/useLenis.js'

// Inner pages are code-split: the home page no longer downloads their code
// before it can show.
// (the Home page too: its sections and text no longer ride along with every other
// page; its first photo is still fetched early by index.html — review P4)
const HomePage = lazy(() => import('./pages/HomePage.jsx'))
const AboutPage = lazy(() => import('./pages/AboutPage.jsx'))
const ContactPage = lazy(() => import('./pages/ContactPage.jsx'))
const EngineeringPage = lazy(() => import('./pages/EngineeringPage.jsx'))
const GalleryPage = lazy(() => import('./pages/GalleryPage.jsx'))
const GlobalPage = lazy(() => import('./pages/GlobalPage.jsx'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage.jsx'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage.jsx'))
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage.jsx'))
const ServicesPage = lazy(() => import('./pages/ServicesPage.jsx'))

// shown for the fraction of a second while a page's code arrives
function PageLoading() {
  return <div className="page-loading" aria-busy="true" aria-label="Loading page" />
}

// an old /projects/<id> address: the Projects page with that project's window open

/* Every new page starts at the top (filter changes on the same page do not scroll). */
function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  useLenis()
  const location = useLocation()
  const reduce = useReducedMotion()
  return (
    // animations: the light motion components (m) with only the features the site
    // uses (no layout / drag), loaded once here — about 25 KB less to download
    <LazyMotion features={domAnimation}>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollToTop />
      {/* (the blue scroll-progress line along the top was removed: asked for) */}
      <Header />
      <main id="main">
        {/* Enter-only page transition: the new page fades up immediately.
            (Waiting for the old page to exit made navigation feel slow.) */}
        <motion.div
            key={location.pathname}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <Suspense fallback={<PageLoading />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:slug" element={<ServiceDetailPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              {/* (the separate project page was removed: asked for) old addresses open
                  the project's window on the Projects page */}
              {/* a project's own address: the Projects page with that project open (search
                  engines list these pages; they used to redirect to ?project=) */}
              <Route path="/projects/:id" element={<ProjectsPage />} />
              <Route path="/engineering" element={<EngineeringPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/global" element={<GlobalPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
            </Suspense>
        </motion.div>
      </main>
      <Footer />
      <WhatsAppButton />
    </LazyMotion>
  )
}
