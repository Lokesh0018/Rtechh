import { AnimatePresence, m as motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Building2, CheckCircle2, ChevronDown, ClipboardList, Headset, Mail, Map as MapIcon, MapPin, MessageCircle, Navigation, Phone, PhoneCall, Send, User, Users } from 'lucide-react'
import { useState } from 'react'
import { EASE } from '../components/ui/Reveal.jsx'
import { CONTACT_PAGE as C } from '../data/pages.js'
import { LOCATIONS } from '../data/projects.js'
import { SERVICES } from '../data/services.js'
import usePageTitle from '../hooks/usePageTitle.js'
import ServicesHero from '../sections/services/ServicesHero.jsx'
import './ContactPage.css'

/* Contact page (2026-12-05, asked for: a complete new design).
   1. The same header as the Services, Projects, Engineering and Global pages, over
      the workshop photo (two engineers reading a drawing), one screen tall, with a
      frosted "talk to an engineer" card: call, WhatsApp, email. (A navy header
      without the photo was tried on 2026-12-05 and taken back: asked for.)
   2. Four ways to reach us as cards: call, WhatsApp, email, the office.
   3. The enquiry: a navy panel (what to send, what happens next, the direct lines)
      beside the form; the project type is picked from chips. The form opens
      WhatsApp to our number with the enquiry written in (no backend).
   4. Common questions (FAQ), answered from the site's own data.
   5. The office on a wide map, with its address on a card over it.
   (Before: a photo header and one section with the details, map and form side by
   side. Earlier version: backups/ContactPage_2026-11-14.) */

const EMPTY = { name: '', company: '', email: '', phone: '', type: '', capacity: '', product: '', details: '' }
const [HQ, PHONE, MAIL] = C.cards
const tel = (n) => `tel:${n.replace(/\s/g, '')}`
// the enquiry goes to this WhatsApp number (https://wa.me/<number>)
const WA_URL = PHONE.href.split('?')[0]

const rise = (reduce, delay = 0) => ({
  initial: reduce ? false : { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -8% 0px' },
  transition: { duration: 0.65, ease: EASE, delay },
})

// the ways to reach us
const CHANNELS = [
  {
    key: 'call',
    Icon: Phone,
    label: 'Call us',
    values: PHONE.lines.map((l) => ({ text: l, href: tel(l) })),
    action: { text: 'Call now', href: tel(PHONE.lines[0]) },
  },
  {
    key: 'wa',
    Icon: MessageCircle,
    label: 'WhatsApp',
    values: [{ text: PHONE.lines[0] }],
    note: 'Quick questions and drawings',
    action: { text: 'Open chat', href: PHONE.href, external: true },
  },
  {
    key: 'mail',
    Icon: Mail,
    label: 'Email',
    values: [{ text: MAIL.lines[0], href: MAIL.href }],
    note: 'Specifications and documents',
    action: { text: 'Write to us', href: MAIL.href },
  },
  {
    key: 'office',
    Icon: MapPin,
    label: 'Head office',
    values: [{ text: 'Dwarakanagar, Visakhapatnam' }],
    note: 'Andhra Pradesh, India',
    action: { text: 'Get directions', href: HQ.href, external: true },
  },
]

// what happens after an enquiry
const STEPS = [
  { Icon: ClipboardList, title: 'Share your requirement', text: 'Furnace capacity, product and the scope you need.' },
  { Icon: Users, title: 'Technical discussion', text: 'Our engineers review it and talk it through with you.' },
  { Icon: Send, title: 'Proposal', text: 'You receive a clear scope and offer for your project.' },
]

// common questions, answered from the site's own data (services, project countries)
const COUNTRIES = LOCATIONS.map((l) => l.country.replace(/ \(Dubai\)$/, ''))
const FAQ = [
  {
    q: 'What should I include in my enquiry?',
    a: 'The furnace capacity (MVA), the ferro alloy you plan to produce, the site location and the scope you need from us — design, equipment, construction or a complete EPC. Drawings or specifications help; you can send them by email or WhatsApp.',
  },
  {
    q: 'Do you take up projects outside India?',
    a: `Yes. Alongside India, our project records include ${COUNTRIES.filter((c) => c !== 'India').join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
  },
  {
    q: 'What services can you provide?',
    a: `${SERVICES.map((x) => x.title).join(', ').replace(/, ([^,]*)$/, ' and $1')}.`,
  },
  {
    q: 'Can you upgrade or troubleshoot an existing furnace?',
    a: 'Yes — furnace upgradation, commissioning and troubleshooting are part of our work. Choose the matching project type in the form and describe the current set-up.',
  },
]

// size: 'half' (two to a row), 'third' (three to a row) or 'wide' (the full row)
function Field({ id, label, required, children, error, size = 'half', hint, icon: Icon }) {
  return (
    <div className={`ctn-field is-${size}${error ? ' has-error' : ''}`}>
      <label htmlFor={id}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : hint && <em> {hint}</em>}
      </label>
      {Icon ? (
        <span className="ctn-input">
          <Icon size={17} aria-hidden="true" />
          {children}
        </span>
      ) : (
        children
      )}
      {error && (
        <p className="ctn-error" id={`${id}-err`}>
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
  const [open, setOpen] = useState(0) // the FAQ answer shown
  const [mapOn, setMapOn] = useState(false) // the Google map, loaded on request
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
    // No backend: the enquiry opens in WhatsApp, to our number, with every detail
    // already written in the message (asked for, 2026-12-05; before: an email).
    const body = [
      '*New project enquiry — R TECHH website*',
      '',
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
    const url = `${WA_URL}?text=${encodeURIComponent(body)}`
    // a new tab on computers (WhatsApp Web), the WhatsApp app on phones
    const tab = window.open(url, '_blank', 'noopener,noreferrer')
    if (!tab) window.location.href = url
    setSent({ company: v.company, type: v.type })
  }

  const field = (k, id) => ({ id: `ct-${id}`, value: v[k], onChange: on(k), 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `ct-${id}-err` : undefined })

  return (
    <div className="pg pg-contact">
      <ServicesHero
        label="Get in touch"
        title="Let's Discuss Your"
        accent="Next Project"
        intro="Ferro alloy plant design, engineering, equipment supply, commissioning and complete project execution — talk to our engineering team."
        image="/images/contact/contact-hero.webp"
        imageAlt="Two engineers in hard hats studying a drawing in a heavy fabrication workshop"
        focus="62% 50%"
        focusPhone="58% 50%"
        stats={[]}
        primary="Send an Enquiry"
        listId="contact-enquiry"
        scrollOffset={0}
        secondary={{ label: 'View Projects', to: '/projects' }}
        extra={
          <div className="ctn-quick">
            <span className="ctn-quick-ico" aria-hidden="true">
              <Headset size={20} />
            </span>
            <div className="ctn-quick-text">
              <b>Talk to an engineer</b>
              <a href={tel(PHONE.lines[0])}>{PHONE.lines[0]}</a>
            </div>
            <div className="ctn-quick-acts">
              <a href={tel(PHONE.lines[0])} aria-label={`Call ${PHONE.lines[0]}`}>
                <Phone size={17} aria-hidden="true" />
              </a>
              <a className="is-wa" href={PHONE.href} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
                <MessageCircle size={17} aria-hidden="true" />
              </a>
              <a href={MAIL.href} aria-label={`Email ${MAIL.lines[0]}`}>
                <Mail size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
        }
      />

      {/* ------------------------------------------------ ways to reach us */}
      <section className="ctn-ways" aria-labelledby="ctn-ways-title">
        <div className="frame">
          <motion.div className="ctn-head" {...rise(reduce)}>
            <p className="ctn-label">
              <span aria-hidden="true" />
              Reach us directly
            </p>
            <h2 id="ctn-ways-title" className="ctn-title">
              Talk to our <span>engineering team</span>
            </h2>
          </motion.div>

          <ul className="ctn-cards">
            {CHANNELS.map(({ key, Icon, label, values, note, action }, k) => (
              <motion.li key={key} className={`ctn-card is-${key}`} {...rise(reduce, 0.06 * k)}>
                <span className="ctn-card-ico" aria-hidden="true">
                  <Icon size={22} />
                </span>
                <p className="ctn-card-label">{label}</p>
                <div className="ctn-card-values">
                  {values.map((x) =>
                    x.href ? (
                      <a key={x.text} href={x.href}>
                        {x.text}
                      </a>
                    ) : (
                      <span key={x.text}>{x.text}</span>
                    ),
                  )}
                </div>
                {note && <p className="ctn-card-note">{note}</p>}
                <a className="ctn-card-go" href={action.href} {...(action.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                  {action.text}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </motion.li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------------------------------------------------- the enquiry */}
      <section id="contact-enquiry" className="ctn-enq" aria-labelledby="ctn-enq-title">
        <div className="frame">
          <motion.div className="ctn-enq-card" {...rise(reduce)}>
            {/* left: what to send and what happens next */}
            <aside className="ctn-side">
              <span className="ctn-side-photo" aria-hidden="true" />
              <p className="ctn-label is-dark">
                <span aria-hidden="true" />
                Project enquiry
              </p>
              <h2 id="ctn-enq-title" className="ctn-side-title">
                Tell us about <span>your plant</span>
              </h2>
              <p className="ctn-side-text">{C.form.text}</p>

              <p className="ctn-side-sub">What happens next</p>
              <ol className="ctn-steps">
                {STEPS.map(({ Icon, title, text }, k) => (
                  <li key={title}>
                    <span className="ctn-step-ico" aria-hidden="true">
                      <Icon size={18} />
                      <i>{k + 1}</i>
                    </span>
                    <div>
                      <b>{title}</b>
                      <p>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="ctn-direct">
                <a href={tel(PHONE.lines[0])}>
                  <PhoneCall size={16} aria-hidden="true" />
                  {PHONE.lines[0]}
                </a>
                <a href={MAIL.href}>
                  <Mail size={16} aria-hidden="true" />
                  {MAIL.lines[0]}
                </a>
              </div>
            </aside>

            {/* right: the form */}
            <div className="ctn-formbox">
              <AnimatePresence mode="wait">
                {sent ? (
                  <motion.div key="sent" className="ctn-sent" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE }} role="status">
                    <span className="ctn-sent-ico" aria-hidden="true">
                      <CheckCircle2 size={34} />
                    </span>
                    <h3>Your enquiry is ready</h3>
                    <p>WhatsApp has opened with your enquiry written in, addressed to our team on {PHONE.lines[0]}. Press send there to reach us.</p>
                    <p className="ctn-sent-meta">
                      Company: {sent.company}
                      {sent.type && ` · Project type: ${sent.type}`}
                    </p>
                    <button
                      type="button"
                      className="ctn-submit is-outline"
                      onClick={() => {
                        setSent(null)
                        setV(EMPTY)
                      }}
                    >
                      New enquiry
                    </button>
                  </motion.div>
                ) : (
                  <motion.form key="form" className="ctn-form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="ctn-form-head">
                      <h3>Send an enquiry</h3>
                      <p>
                        Fields marked <span aria-hidden="true">*</span>
                        <span className="sr-only">with an asterisk</span> are required.
                      </p>
                    </div>

                    <Field id="ct-name" icon={User} label="Full name" required error={errors.name}>
                      <input {...field('name', 'name')} autoComplete="name" placeholder="Your name" />
                    </Field>
                    <Field id="ct-company" icon={Building2} label="Company name" required error={errors.company}>
                      <input {...field('company', 'company')} autoComplete="organization" placeholder="Company" />
                    </Field>
                    <Field id="ct-email" icon={Mail} label="Email address" required error={errors.email}>
                      <input {...field('email', 'email')} type="email" autoComplete="email" placeholder="name@company.com" />
                    </Field>
                    <Field id="ct-phone" icon={Phone} label="Phone number" required error={errors.phone}>
                      <input {...field('phone', 'phone')} type="tel" autoComplete="tel" placeholder="+91" />
                    </Field>

                    <fieldset className="ctn-field is-wide ctn-types">
                      <legend>
                        Project type <em>(optional)</em>
                      </legend>
                      <div className="ctn-chips">
                        {C.form.projectTypes.map((t) => (
                          <label key={t} className={`ctn-chip${v.type === t ? ' is-on' : ''}`}>
                            <input
                              type="radio"
                              name="ct-type"
                              value={t}
                              checked={v.type === t}
                              onChange={on('type')}
                              onClick={() => v.type === t && setV((x) => ({ ...x, type: '' }))}
                            />
                            {t}
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <Field id="ct-capacity" label="Furnace capacity (MVA)" hint="(optional)">
                      <input id="ct-capacity" inputMode="decimal" value={v.capacity} onChange={on('capacity')} placeholder="e.g. 2 × 15" />
                    </Field>
                    <Field id="ct-product" label="Ferro alloy product" hint="(optional)">
                      <input id="ct-product" value={v.product} onChange={on('product')} placeholder="e.g. SiMn, FeCr, FeSi" />
                    </Field>
                    <Field id="ct-details" label="Project scope & details" required error={errors.details} size="wide">
                      <textarea {...field('details', 'details')} rows={4} placeholder="Tell us about the plant, the scope you need and your timeline." />
                    </Field>
                    <button type="submit" className="ctn-submit is-wa">
                      <MessageCircle size={18} aria-hidden="true" /> Send on WhatsApp
                    </button>
                    <p className="ctn-submit-note">Opens WhatsApp with your details already written in — just press send.</p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ----------------------------------------------------------- FAQ */}
      <section className="ctn-faq" aria-labelledby="ctn-faq-title">
        <div className="frame ctn-faq-grid">
          <motion.div className="ctn-faq-head" {...rise(reduce)}>
            <p className="ctn-label">
              <span aria-hidden="true" />
              Questions
            </p>
            <h2 id="ctn-faq-title" className="ctn-title">
              Before you <span>get in touch</span>
            </h2>
            <p className="ctn-faq-text">Quick answers to what clients usually ask us first. Anything else — call or message us directly.</p>
            <a className="ctn-faq-call" href={tel(PHONE.lines[0])}>
              <PhoneCall size={17} aria-hidden="true" />
              {PHONE.lines[0]}
            </a>
          </motion.div>
          <motion.div className="ctn-faq-list" {...rise(reduce, 0.08)}>
            {FAQ.map((f, i) => {
              const isOpen = open === i
              return (
                <div key={f.q} className={`ctn-faq-item${isOpen ? ' is-open' : ''}`}>
                  <h3>
                    <button type="button" aria-expanded={isOpen} aria-controls={`ctn-faq-${i}`} id={`ctn-faq-q-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
                      <span>{f.q}</span>
                      <ChevronDown size={20} aria-hidden="true" />
                    </button>
                  </h3>
                  <div className="ctn-faq-a" id={`ctn-faq-${i}`} role="region" aria-labelledby={`ctn-faq-q-${i}`}>
                    <div>
                      <p>{f.a}</p>
                    </div>
                  </div>
                </div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* ----------------------------------------------------- the office */}
      <section className="ctn-visit" aria-labelledby="ctn-visit-title">
        <div className="frame">
          <motion.div className="ctn-map" {...rise(reduce)}>
            {/* the Google map loads only when asked for (it is 0.5–1 MB of Google's
                code and tiles); until then a light stand-in with the button */}
            {mapOn ? (
              <iframe title="R TECHH head office on the map" src={C.map.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            ) : (
              <div className="ctn-map-stand">
                <span className="ctn-map-pin" aria-hidden="true">
                  <MapPin size={26} />
                </span>
                <button type="button" className="ctn-map-load" onClick={() => setMapOn(true)}>
                  <MapIcon size={17} aria-hidden="true" />
                  Show map
                </button>
              </div>
            )}
            <div className="ctn-office">
              <span className="ctn-office-ico" aria-hidden="true">
                <MapPin size={20} />
              </span>
              <p className="ctn-office-label">Head office</p>
              <h2 id="ctn-visit-title">Visakhapatnam, Andhra Pradesh</h2>
              <p className="ctn-office-text">{HQ.text}</p>
              <div className="ctn-office-actions">
                <a className="ctn-office-btn" href={HQ.href} target="_blank" rel="noopener noreferrer">
                  <Navigation size={16} aria-hidden="true" />
                  Get directions
                </a>
                <a className="ctn-office-link" href={C.map.link} target="_blank" rel="noopener noreferrer">
                  Open in Maps <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
