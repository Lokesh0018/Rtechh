// Firebase web app for the "rtechh-c085f" project (config from the Firebase console;
// these values are public identifiers, not secrets).
const firebaseConfig = {
  apiKey: 'AIzaSyAgjT_yPNoRgwFk6x_c0ZsITzBLN6ylBvs',
  authDomain: 'rtechh-c085f.firebaseapp.com',
  projectId: 'rtechh-c085f',
  storageBucket: 'rtechh-c085f.firebasestorage.app',
  messagingSenderId: '388333384293',
  appId: '1:388333384293:web:d511d17136bed9c7978c8c',
  measurementId: 'G-7QE3SJYVXQ',
}

// Enquiries as GA4 "generate_lead" events (2026-12-08, SEO report: page views alone do
// not show which pages bring enquiries). Taps on phone, email and WhatsApp links are
// picked up anywhere on the site; the Contact form calls trackLead('whatsapp_form').
// Events from before analytics has loaded wait in a short queue.
let sendLead = null
const queued = []
export function trackLead(method) {
  if (sendLead) sendLead(method)
  else if (queued.length < 10) queued.push(method)
}
function watchLeadLinks() {
  document.addEventListener(
    'click',
    (e) => {
      const a = e.target.closest?.('a[href]')
      if (!a) return
      const href = a.getAttribute('href')
      if (href.startsWith('tel:')) trackLead('phone')
      else if (href.startsWith('mailto:')) trackLead('email')
      else if (/wa\.me|whatsapp\.com/.test(href)) trackLead('whatsapp')
    },
    { capture: true, passive: true },
  )
}

// Start Google Analytics after the page has loaded, so it never slows the first paint.
// Only on the live site, not while developing locally.
export function startAnalytics() {
  if (!import.meta.env.PROD || typeof window === 'undefined') return
  watchLeadLinks()

  const run = async () => {
    try {
      const [{ initializeApp }, { getAnalytics, isSupported }] = await Promise.all([
        import('firebase/app'),
        import('firebase/analytics'),
      ])
      if (!(await isSupported())) return
      const analytics = getAnalytics(initializeApp(firebaseConfig))
      const { logEvent } = await import('firebase/analytics')
      sendLead = (method) => logEvent(analytics, 'generate_lead', { method, page_path: location.pathname })
      queued.splice(0).forEach(sendLead)
    } catch {
      // analytics is optional; never let it break the site
    }
  }

  const later = () =>
    'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 4000 }) : setTimeout(run, 2000)

  if (document.readyState === 'complete') later()
  else window.addEventListener('load', later, { once: true })
}
