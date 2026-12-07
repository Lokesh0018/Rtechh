import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import usePageTitle from '../hooks/usePageTitle.js'

export default function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <div className="pg nf">
      <div className="frame">
        <p className="ph-eyebrow">
          <span className="label-tick" aria-hidden="true" />
          404
        </p>
        <h1 className="nf-title">This page could not be found.</h1>
        <p className="nf-text">The link may be out of date. Use the menu above, or go back to the home page.</p>
        <Link to="/" className="chamfer chamfer-primary">
          BACK TO HOME <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}
