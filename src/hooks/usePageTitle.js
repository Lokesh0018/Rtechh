import { useEffect } from 'react'
import { BRAND } from '../data/home.js'

/* Sets the browser tab title for an inner page and restores it on leave. */
export default function usePageTitle(title) {
  useEffect(() => {
    const previous = document.title
    document.title = `${title} | ${BRAND}`
    return () => {
      document.title = previous
    }
  }, [title])
}
