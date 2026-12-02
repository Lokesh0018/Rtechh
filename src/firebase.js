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

// Start Google Analytics after the page has loaded, so it never slows the first paint.
// Only on the live site, not while developing locally.
export function startAnalytics() {
  if (!import.meta.env.PROD || typeof window === 'undefined') return

  const run = async () => {
    try {
      const [{ initializeApp }, { getAnalytics, isSupported }] = await Promise.all([
        import('firebase/app'),
        import('firebase/analytics'),
      ])
      if (!(await isSupported())) return
      getAnalytics(initializeApp(firebaseConfig))
    } catch {
      // analytics is optional; never let it break the site
    }
  }

  const later = () =>
    'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 4000 }) : setTimeout(run, 2000)

  if (document.readyState === 'complete') later()
  else window.addEventListener('load', later, { once: true })
}
