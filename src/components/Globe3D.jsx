import { useEffect, useRef, useState } from 'react'
import './globe3d.css'

/* The Global page's 3D Earth (see globeScene.js). The three.js scene is loaded only
   when this mounts; until it is ready a dark "space" panel shows. Only the globe is
   ever shown (asked for: never the flat dotted map):
   - if its code can't be fetched (a page left open while the site was rebuilt or
     redeployed), it tries again, then reloads the page once;
   - if the browser can't draw 3D at all, a still picture of the same globe with its
     flags is shown (the country list above it still works).
   `active` is the country the Earth turns to; clicking a flag calls onPick. */
const RELOADED = 'g3d-reloaded'

async function loadScene() {
  let err
  for (let i = 0; i < 3; i++) {
    try {
      return await import('./globeScene.js')
    } catch (e) {
      err = e
      await new Promise((r) => setTimeout(r, 600 * (i + 1)))
    }
  }
  throw err
}

export default function Globe3D({ locations, active, onPick, reduce, homeLabel }) {
  const host = useRef(null)
  const scene = useRef(null)
  const pickRef = useRef(onPick)
  const activeRef = useRef(active)
  pickRef.current = onPick
  activeRef.current = active
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    loadScene()
      .then(({ initGlobeScene }) => {
        try {
          sessionStorage.removeItem(RELOADED)
        } catch {
          // storage blocked: nothing to clear
        }
        if (cancelled || !host.current) return
        try {
          scene.current = initGlobeScene(host.current, { locations, homeLabel, reduce, onPick: (i) => pickRef.current(i) })
          scene.current.setActive(activeRef.current)
          setReady(true)
        } catch {
          // the browser can't draw 3D: the still picture of the globe
          setFailed(true)
        }
      })
      .catch(() => {
        if (cancelled) return
        // the code still can't be fetched: reload the page once to pick up the
        // current site; if that already happened, show the still picture
        let again = false
        try {
          again = sessionStorage.getItem(RELOADED) === '1'
          if (!again) sessionStorage.setItem(RELOADED, '1')
        } catch {
          again = true
        }
        if (again) setFailed(true)
        else window.location.reload()
      })
    return () => {
      cancelled = true
      scene.current?.dispose()
      scene.current = null
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    scene.current?.setActive(active)
  }, [active])

  if (failed)
    return (
      <div className="g3d g3d-still is-ready" role="img" aria-label="Earth showing R TECHH's project countries and routes from India">
        <img src="/assets/globe/globe-still.jpg" alt="" />
      </div>
    )

  return (
    // the Earth picture is NASA's Blue Marble (public domain, no credit needed)
    <div className={`g3d${ready ? ' is-ready' : ''}`} ref={host} role="img" aria-label="3D Earth showing R TECHH's project countries and routes from India" />
  )
}
