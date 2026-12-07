import { m as motion, useReducedMotion } from 'framer-motion'
import { EASE } from '../../components/ui/Reveal.jsx'
import StatValue from '../../components/ui/StatValue.jsx'
import './ServiceHeroWide.css'
import Img, { rsp } from '../../components/ui/Img.jsx'

/* Full-width photo hero (service pages, the Services page): one industrial
   photograph edge to edge, a soft dark shade for reading, an optional breadcrumb,
   the small category line, the heading in white with its last word in brand blue,
   and a short description. No cards, borders or statistics; the text only fades in.
   `short` makes it a little lower (for listing pages); `stats` adds a plain row of
   figures under the description; `orange` uses the site's orange (not blue) for the
   highlighted word and the small label; `trimBottom` (e.g. 0.12) cuts that share
   off the bottom of the photo; `compact` makes it lower with a smaller, wider
   heading (for long titles, so less of the photo shows); `mini` makes it a low
   strip (a short heading and one line); `children` go under the description
   (e.g. a project's location); `heading` replaces the usual heading colouring
   with the page's own (e.g. About: "R" in blue, "TECHH" in orange, like the logo);
   `light` keeps the dark shade to the words on the left so a bright photo shows as
   it is on the right; `whole` shows the whole photo exactly as taken, not cropped
   or enlarged, standing in the right part on plain dark ground with the words on
   the left (Engineering's upright furnace photo).
   This is the one page header used across the site (all inner pages with a
   header photo: About, Services and each service/capability, Projects and each
   project, Engineering, Global, Contact). */
/* `split` (Global): the words on plain navy on the left, the photo as a full-height
   panel on the right that fades into the navy at its left edge, so nothing covers the
   photo (asked for: the company name on the office wall must show clearly); phones:
   the photo on top, the words under it. */
/* `framed` (service and capability pages): the words on plain navy on the left and
   the whole photo on the right in a rounded frame at its own shape, never shown
   larger than it really is — so smaller photos stay sharp (asked for: stretched
   across the screen they looked blurred); phones: the photo on top. */
/* `wideFrame` (with `framed`): the frame keeps a wide 3 : 2 shape instead of filling
   the height, for landscape photos that should show whole (Global, Services,
   Projects). */
/* `side` ({ src, alt, focus }) (Services, asked for 2026-11-28 with the user's own
   picture): a second photo on the right, behind a slanted white line, with a short
   orange line and a thin white line under the heading; phones show the main photo
   only. */
export default function ServiceHeroWide({ title, heading, intro, image, imageAlt, stats, side, short = false, compact = false, mini = false, orange = false, light = false, whole = false, split = false, framed = false, wideFrame = false, focus = '50% 50%', trimBottom = 0, children }) {
  const reduce = useReducedMotion()
  // `whole` (Engineering): a soft entrance, asked for: the words fade up slightly
  // together and the photo fades in, both in 0.6 s, nothing more
  const fade = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: whole ? 10 : 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: whole ? 0.6 : 0.9, ease: EASE, delay: whole ? 0 : delay },
  })
  // the highlighted ending: a bracketed part at the end ("(Operation & Maintenance)",
  // "(Vizag)"), otherwise the last word
  const bracket = /^(.*?)\s*(\([^)]*\))\s*$/.exec(title)
  const words = title.split(' ')
  const head = bracket ? bracket[1] : words.slice(0, -1).join(' ')
  const last = bracket ? bracket[2] : words[words.length - 1]

  return (
    <header className={`swh${side ? ' has-side' : ''}${side?.vivid ? ' is-vivid' : ''}${short ? ' is-short' : ''}${compact ? ' is-compact' : ''}${mini ? ' is-mini' : ''}${orange ? ' is-orange' : ''}${light ? ' is-light' : ''}${whole ? ' is-whole' : ''}${split ? ' is-split' : ''}${framed ? ' is-framed' : ''}${framed && wideFrame ? ' is-wideframe' : ''}${image ? '' : ' is-plain'}`}>
      {/* no photo (a project with no matching photograph): plain dark steel instead */}
      {image && (
        <motion.img
          className="swh-photo"
          {...rsp(image, '100vw')}
          alt={imageAlt}
          /* trimBottom: enlarge the photo from its top edge so a strip at the bottom
             (e.g. a phone camera's "Shot on…" mark) falls outside the frame */
          style={
            framed
              ? // framed: the bottom strip is cut off instead (the photo is not enlarged)
                { objectPosition: focus, clipPath: trimBottom ? `inset(0 0 ${trimBottom * 100}% 0 round 14px)` : undefined }
              : { objectPosition: focus, scale: 1 + trimBottom, originY: 0 }
          }
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: whole ? 0.6 : 1.2, ease: 'easeOut' }}
        />
      )}
      <span className="swh-shade" aria-hidden="true" />
      {side && (
        <motion.div
          className="swh-side"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        >
          <Img src={side.src} alt={side.alt || ''} style={{ objectPosition: side.focus || '50% 50%' }} />
        </motion.div>
      )}

      <div className="frame swh-in">
        {/* the breadcrumb ("HOME › ABOUT") and the small orange line above the heading
            ("ABOUT OUR FIRM") were removed on every page (asked for, 2026-11-27); pages
            still pass `crumbs` and `eyebrow`, they are just not shown */}
        <motion.h1 className="swh-title" {...fade(0.25)} aria-label={heading ? title : undefined}>
          {heading || (
            <>
              {head} <span>{last}</span>
            </>
          )}
        </motion.h1>
        {/* (the orange and white line under the heading was removed: asked for, 2026-12-01) */}
        {intro && (
          <motion.p className="swh-intro" {...fade(0.4)}>
            {intro}
          </motion.p>
        )}
        {children && (
          <motion.div className="swh-extra" {...fade(0.5)}>
            {children}
          </motion.div>
        )}

        {/* optional statistics: one plain row, thin lines between, no boxes */}
        {stats?.length > 0 && (
          <motion.dl className="swh-stats" {...fade(0.55)}>
            {stats.map((st) => (
              <div key={st.label} className="swh-stat">
                <dt>{st.label}</dt>
                {/* counts up each time the hero comes into view; words stay as written */}
                <StatValue value={st.value} />
              </div>
            ))}
          </motion.dl>
        )}
      </div>
    </header>
  )
}
