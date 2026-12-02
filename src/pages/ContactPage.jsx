import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, CheckCircle2, Send } from 'lucide-react'
import { useState } from 'react'
import ServiceHeroWide from '../components/shared/ServiceHeroWide.jsx'
import { EASE } from '../components/ui/Reveal.jsx'
import { CONTACT_PAGE as C } from '../data/pages.js'
import usePageTitle from '../hooks/usePageTitle.js'
import './ContactPage.css'

/* Contact page, kept simple: a photo header with the heading and one short line;
   then one section that fits one laptop screen (asked for) — the contact details
   (phone, WhatsApp, email, office) with the map on the left, the enquiry form on the
   right, both columns the same height. (The long paragraphs, tagline,
   card titles, coordinates and separate map section were removed.
   Earlier version: backups/ContactPage_2026-11-14.) */

const EMPTY = { name: '', company: '', email: '', phone: '', type: '', capacity: '', product: '', details: '' }
const [HQ, PHONE, MAIL] = C.cards

const rise = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { duration: 0.6, ease: EASE, delay },
})

// size: 'half' (two to a row), 'third' (three to a row) or 'wide' (the full row)
function Field({ id, label, required, children, error, size = 'half' }) {
  return (
    <div className={`ctx-field is-${size}${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && (
        <p className="ctx-error" id={`${id}-err`}>
          {error}
        </p>
      )}
    </div>
  )
}

export default function ContactPage() {
  usePageTitle('Contact')
  const reduce = useReducedMotion()
  const [v, setV] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const on = (k) => (e) => setV((x) => ({ ...x, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    const err = {}
    if (!v.name.trim()) err.name = 'Please enter your full name.'
    if (!v.company.trim()) err.company = 'Please enter your company name.'
    if (!/^\S+@\S+\.\S+$/.test(v.email)) err.email = 'Please enter a valid email address.'
    if (v.phone.replace(/\D/g, '').length < 7) err.phone = 'Please enter a valid phone number.'
    if (!v.details.trim()) err.details = 'Please describe your project scope.'
    setErrors(err)
    if (Object.keys(err).length) {
      document.getElementById(`ct-${Object.keys(err)[0]}`)?.focus()
      return
    }
    // No backend: the enquiry opens in the visitor's email app, already filled in.
    const body = [
      `Full name: ${v.name}`,
      `Company: ${v.company}`,
      `Email: ${v.email}`,
      `Phone: ${v.phone}`,
      `Project type: ${v.type || '-'}`,
      `Furnace capacity (MVA): ${v.capacity || '-'}`,
      `Ferro alloy product: ${v.product || '-'}`,
      '',
      'Project scope & details:',
      v.details,
    ].join('\n')
    window.location.href = `mailto:${C.form.email}?subject=${encodeURIComponent(`Project Enquiry - ${v.company}`)}&body=${encodeURIComponent(body)}`
    setSent({ company: v.company, type: v.type })
  }

  const field = (k, id) => ({ id: `ct-${id}`, value: v[k], onChange: on(k), 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `ct-${id}-err` : undefined })

  return (
    <div className="pg pg-contact">
      <ServiceHeroWide
        compact
        mini
        orange
        title={C.title}
        intro="Ferro Alloy plant design, engineering, equipment supply, commissioning and project execution."
        crumbs={[{ label: 'CONTACT' }]}
        // the picture the user supplied for this page (2026-11-25: "edhi pettu photo
        // exact ga"): two engineers reading a drawing in a fabrication shop. It came
        // as a mock-up with a navbar, the words and a WhatsApp icon drawn in; those
        // were cut off / cleaned out (.qa/scripts/contact-hero.mjs) so the page's real
        // ones are used. `light`: the dark shade only behind the words on the left.
        // (Before: office-interior.jpg, then for an hour office-entrance.jpg.)
        // 2026-12-02: the user's second picture of it — the whole workshop, no blue on the
        // left (the first one had a dark-blue left side in the picture itself); cleaned
        // the same way (.qa/scripts/contact-hero2.mjs). Laptops show the picture whole
        // (contactSimple.css).
        light
        image="/images/contact/contact-hero.webp"
        imageAlt="Two engineers in hard hats studying a drawing in a heavy fabrication workshop"
        focus="62% 50%"
      />

      <section className="ctx">
        <div className="frame ctx-grid">
          {/* left: the ways to reach us, then the map */}
          <motion.div className="ctx-info" {...rise(reduce)}>
            <ul className="ctx-list">
              <li>
                <p className="ctx-label">PHONE</p>
                {/* both numbers and WhatsApp on one line (kept compact: one screen) */}
                <div className="ctx-phones">
                  {PHONE.lines.map((l) => (
                    <a key={l} className="ctx-value" href={`tel:${l.replace(/\s/g, '')}`}>
                      {l}
                    </a>
                  ))}
                  <a className="ctx-btn" href={PHONE.href} target="_blank" rel="noopener noreferrer">
                    WhatsApp us <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                </div>
              </li>
              <li>
                <p className="ctx-label">EMAIL</p>
                <a className="ctx-value" href={MAIL.href}>
                  {MAIL.lines[0]}
                </a>
              </li>
              <li>
                <p className="ctx-label">OFFICE</p>
                <p className="ctx-text">{HQ.text}</p>
                <a className="ctx-link" href={HQ.href} target="_blank" rel="noopener noreferrer">
                  Get directions <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            </ul>
            <div className="ctx-map">
              <iframe title="Office location map" src={C.map.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </div>
          </motion.div>

          {/* right: the enquiry form */}
          <motion.div className="ctx-form-card" {...rise(reduce, 0.08)}>
            <h2 className="ctx-form-title">
              Send an <span>enquiry</span>
            </h2>
            <AnimatePresence mode="wait">
              {sent ? (
                <motion.div key="sent" className="ctx-sent" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} role="status">
                  <CheckCircle2 size={36} aria-hidden="true" />
                  <h3>Project enquiry ready</h3>
                  <p>Your email app has opened with the enquiry filled in, addressed to {C.form.email}. Send it from there to reach the team.</p>
                  <p className="ctx-sent-meta">
                    Company: {sent.company}
                    {sent.type && ` · Project type: ${sent.type}`}
                  </p>
                  <button
                    type="button"
                    className="ctx-submit is-outline"
                    onClick={() => {
                      setSent(null)
                      setV(EMPTY)
                    }}
                  >
                    New enquiry
                  </button>
                </motion.div>
              ) : (
                <motion.form key="form" className="ctx-form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Field id="ct-name" label="Full name" required error={errors.name}>
                    <input {...field('name', 'name')} autoComplete="name" />
                  </Field>
                  <Field id="ct-company" label="Company name" required error={errors.company}>
                    <input {...field('company', 'company')} autoComplete="organization" />
                  </Field>
                  <Field id="ct-email" label="Email address" required error={errors.email}>
                    <input {...field('email', 'email')} type="email" autoComplete="email" />
                  </Field>
                  <Field id="ct-phone" label="Phone number" required error={errors.phone}>
                    <input {...field('phone', 'phone')} type="tel" autoComplete="tel" />
                  </Field>
                  <Field id="ct-type" label="Project type" size="third">
                    <select id="ct-type" value={v.type} onChange={on('type')}>
                      <option value="">Select project type</option>
                      {C.form.projectTypes.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </Field>
                  <Field id="ct-capacity" label="Furnace capacity (MVA)" size="third">
                    <input id="ct-capacity" inputMode="decimal" value={v.capacity} onChange={on('capacity')} />
                  </Field>
                  <Field id="ct-product" label="Ferro alloy product" size="third">
                    <input id="ct-product" value={v.product} onChange={on('product')} />
                  </Field>
                  <Field id="ct-details" label="Project scope & details" required error={errors.details} size="wide">
                    <textarea {...field('details', 'details')} rows={3} />
                  </Field>
                  <button type="submit" className="ctx-submit">
                    Send enquiry <Send size={16} aria-hidden="true" />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
