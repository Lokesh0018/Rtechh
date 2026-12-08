# RTECHH.IN and RTECHH.COM: SEO, AEO and GEO Report

Prepared 2026-12-08. Covers work done 2026-12-07 and 2026-12-08, all of it live on both domains.

**How to read the data.** Figures marked *Search Console* are Google's own data for rtechh.in (verified Domain property). rtechh.com was verified on 2026-12-07, so it has no history yet. No keyword-volume tool (Semrush, Ahrefs, Keyword Planner) was available. **Search volumes are therefore marked "not available"**, and difficulty ratings are labelled estimates. Nothing in this report is an invented statistic.

Companion files:
- `docs/seo/keyword-map.csv`: the keyword spreadsheet and page mapping (41 keywords).
- `docs/google-business-profile/GBP-setup-package.md`: the Google Business Profile package (prepared separately).

---

## Summary

| | Before (2026-12-06) | Now (live) |
|---|---|---|
| Raw HTML of each page | empty `<div id="root">` (identical on every page) | the page's own heading, text, lists, contact details |
| Home page in Google | **not indexed** ("Duplicate without user-selected canonical") on both domains | indexing requested 2026-12-07; re-crawl pending |
| Canonical / sitemap / robots / llms.txt | none | on every page; 84 URLs per sitemap; robots allows search and AI crawlers |
| Structured data | none | ProfessionalService (LocalBusiness), WebSite, WebPage, BreadcrumbList, Service, FAQPage. Rich Results Test: **valid** |
| Brand searches ("rtechh") | 0 impressions in 16 months | one-word **RTECHH** and former name **RS Associates** now in titles, descriptions, footer and schema |
| Project pages (the site's main source of Google impressions) | redirected by JavaScript | each is its own canonical page, in the sitemap, linked from the Home page |
| Lead tracking | page views only | GA4 `generate_lead` events for phone, email, WhatsApp and the enquiry form |
| Search Console | rtechh.in only | both domains verified, sitemaps submitted |

**Main remaining risk:** both domains serve the same site. Section 3 explains why that limits rankings and what to decide.

---

## 1. RTECHH.IN: SEO audit

**Stack.**
- **Framework:** Vite 8 + React 19 single-page app, using React Router routes (`src/App.jsx`).
- **Hosting:** static files on Hostinger (Apache/LiteSpeed behind Hostinger CDN).
- **Per-page HTML:** written at build time by `scripts/build-static-routes.mjs`.
- **SEO libraries:** no react-helmet or similar was present, and none was added. Tags are written into each page's HTML at build time. Inner pages set their tab title with `usePageTitle`.

**Business.**
- **What it is:** R TECHH (RTECHH), formerly RS Associates, based in Visakhapatnam, Andhra Pradesh.
- **Work:** design, detailed engineering, equipment supply, fabrication, erection, commissioning and EPC for Ferro Alloy plants and Submerged Electric Arc Furnaces (2.6–51 MVA).
- **Track record:** 57 project records in 8 countries.
- **Customers:** ferro alloy producers (FeSi, FeCr, SiMn, FeMn) and related plants (sinter, briquetting, metal recovery).

**Indexing (Search Console, rtechh.in):**
- **Coverage on 2026-12-04:** 97 pages indexed, 10 not indexed.
- **Why the 10 weren't indexed:**
  - Duplicate without user-selected canonical: 5, including the **home page**. Fixed with self-canonicals and unique per-page HTML.
  - Page with redirect: 3. Expected (slashless addresses redirect to `/…/`).
  - Soft 404: 1. Fixed: unknown pages now return a real 404 status.
  - Excluded by noindex: 1.
- **Clicks and impressions:** 2 clicks and 166 impressions in total. Search Console data starts 2026-11-25.
- **Countries:** India 106 impressions, United Kingdom 17, United States 5, others under 5.
- **What drives impressions:** project pages (client names) and `/services/metal-recovery-plant/`.

**Lighthouse, live home page (2026-12-08):**

| | Performance | SEO | Accessibility | Best practices | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Mobile | 59 | **100** | 93 | 100 | 3.6 s | 0.012 | 1.49 s |
| Desktop | 94 | **100** | 90 | 100 | 0.9 s | 0.003 | 0.15 s |
| Service page, mobile | 59 | 100 | 96 | 100 | 4.7 s | 0 | 1.0 s |

- **Field data:** there is no real-user data (CrUX), because traffic is too low for Google to report it.
- **INP:** can't be measured in a lab test; it is reported from real users once traffic grows.

**Issues found (status):**

| Priority | Issue | Status |
|---|---|---|
| Critical | All pages served identical empty HTML, so Google treated pages, including the home page, as duplicates | **Fixed**: per-page content, title, description and canonical |
| Critical | Brand searched as one word ("rtechh"), site wrote "R TECHH" | **Fixed**: RTECHH in title, h1, description, footer and schema |
| Critical | Project pages (main impression source) redirected via JavaScript, then canonicalised to `/projects/` | **Fixed**: each is self-canonical, in the sitemap, and opens the Projects page with that project's window |
| High | No sitemap, robots.txt or structured data | **Fixed** |
| High | Unknown addresses returned 200 (soft 404) | **Fixed**: 404 status via `ErrorDocument` |
| High | `www.` served a duplicate copy | **Fixed**: 301 to the non-www address |
| High | Home page title 85 characters (cut off in results) | **Fixed**: 54 characters |
| High | Two service pages shared one description | **Fixed** |
| High | Home project cards all linked to `/projects` | **Fixed**: each links to its project page |
| Medium | Mobile performance 59 (TBT 1.5 s from JavaScript animation work on a slow emulated phone) | Open: see section 7 |
| Medium | App links have no trailing slash, so crawlers take one 301 hop (`/about` → `/about/`) | Open: harmless; fix when convenient |
| Medium | Two identical project records (yangchhak-1 / yangchhak-2) | Handled: the second points to the first. **Owner to check the data** |
| Low | 33 project titles longer than 65 characters (long client names) | Accepted: the client name comes first |
| Low | 13 descriptions at 161–167 characters | Accepted |
| Low | Accessibility: colour contrast, labels | **Fixed** (5 items); nav dropdown carets slightly small (left: design) |

## 2. RTECHH.COM: SEO audit

**Same codebase, same build and same content** as rtechh.in, deployed to its own Hostinger site. Everything in section 1 applies. Differences:
- **Search Console:** verified 2026-12-07 (DNS TXT record added through Hostinger), and its sitemap is submitted. There's no performance history yet.
- **Home page:** last crawled 2026-11-19 and not indexed ("Duplicate without user-selected canonical"). Indexing was requested 2026-12-07.
- **Links:** has an external link from **rsagroups.com** (Search Console referring page).
- **Canonicals:** each page names its own rtechh.com address, as you decided on 2026-12-07.

## 3. Two-domain strategy

**Relationship (verified):** the same business, the same owner (one Hostinger account) and an identical site. The domains don't serve different divisions, audiences or markets.

| Strategy | Fit | Notes |
|---|---|---|
| A. Independent SEO | **Not possible as built** | Needs different content and keywords per domain; both domains publish the same pages |
| B. Shared brand, coordinated | Possible only with different content per domain | e.g. .com for international buyers (Oman, Zambia, UAE, Egypt…), .in for India. Needs a content split |
| C. Primary + secondary | **Best fit for the facts** | One canonical address per page concentrates rankings. Can be done with cross-domain canonicals (both sites stay visible) or a 301 redirect |

**Current setup (your decision, 2026-12-07):** each domain is its own canonical. This is implemented and live.

**Risk:** Google sees two copies of every page. It will usually pick one domain per page on its own, and ranking signals such as links are split between them.

**Recommendation:** choose rtechh.in or rtechh.com as the main domain. Then point the other domain's canonicals to it, a one-line build setting. Or redirect it, if the second domain needn't show the site itself. This is **not** implemented, because it reverses your earlier decision; it needs your approval.

## 4. Keyword research

The full sheet is `docs/seo/keyword-map.csv`, with 41 keywords, each assigned a domain and page. Highlights:

- **Real demand already visible (Search Console):**
  - "metal recovery plant": 17 impressions, position 21.9. **The best non-brand opportunity.**
  - "furnace upgrade": position 60.7. "Furnace retrofitting": position 76.
  - "Arc furnace manufacturers in India": position 59. The intent only partly matches, since R TECHH isn't a furnace maker.
  - Client-name searches: Maha Thermal Power, Orissa Steel & Power, Southern Africa Ferro Alloys, Berry Alloys and Shakambhari Ispat, mostly at positions 8–10.
- **High-intent commercial targets:**
  - ferro alloy plant EPC contractor India
  - submerged arc furnace design
  - SAF erection and commissioning
  - briquetting plant for ferro alloy fines
  - slag metal recovery plant
- **Local:**
  - ferro alloy consultant Visakhapatnam
  - heavy steel fabrication Visakhapatnam
  - heavy equipment fabrication Vizag
- **Brand:** rtechh, r techh, rtechh visakhapatnam, rs associates visakhapatnam.
- **Questions and AI-style queries:**
  - what is a submerged arc furnace
  - how to choose SAF transformer MVA
  - who designs submerged arc furnaces in India

## 5. Page-wise keyword mapping

| Page | Primary keyword | Secondary |
|---|---|---|
| `/` | rtechh / SAF and ferro alloy plant engineering | r techh, rs associates, Visakhapatnam |
| `/about/` | rs associates visakhapatnam (former name) | ferro alloy plant consultants Andhra Pradesh |
| `/services/` | ferro alloy plant services | SAF design, supply, EPC |
| `/services/ferro-alloy-design-engineering/` | submerged arc furnace design | ferro alloy plant design, FeSi/FeCr plant engineering |
| `/services/basic-detailed-design/` | SAF detailed engineering | plant layout drawings |
| `/services/ferro-alloy-epc-contracts/` | ferro alloy plant EPC contractor India | silico manganese plant setup |
| `/services/epc-projects/` | complete EPC ferro alloy project | turnkey |
| `/services/installation-commissioning/` | SAF erection and commissioning | furnace commissioning |
| `/services/furnace-upgradation/` | furnace upgrade | furnace retrofitting |
| `/services/metal-recovery-plant/` | metal recovery plant | slag metal recovery, jigging plant |
| `/services/briquetting-plants/` | briquetting plant for ferro alloy fines | |
| `/services/sintering-plants/` | sintering plant design | |
| `/services/heavy-steel-fabrication-erection/` | heavy steel fabrication Visakhapatnam | structural erection |
| `/services/heavy-equipment-fabrication-supply-vizag/` | heavy equipment fabrication Vizag | |
| `/services/electrode-assembly/` | electrode column assembly SAF | |
| `/projects/` | ferro alloy projects | SAF projects India |
| `/projects/<id>/` | client name + capacity + alloy | (navigational) |
| `/global/` | ferro alloy projects abroad | Oman, Zambia, UAE, Bhutan, Bangladesh, Georgia, Egypt |
| `/contact/` | ferro alloy consultant Visakhapatnam | rtechh contact |

## 6. Cross-domain keyword conflicts

| Conflict | Severity | Resolution |
|---|---|---|
| Every keyword is targeted by both domains (identical pages) | **High** | Section 3: choose one main domain (cross-domain canonical or redirect) |
| `/services/ferro-alloy-epc-contracts/` vs `/services/epc-projects/` | Medium | Keep "EPC contractor India" on the first and "complete / turnkey EPC project" on the second. Their titles and descriptions are now distinct |
| `/services/ferro-alloy-design-engineering/` vs `/services/basic-detailed-design/` | Medium | They shared a description (fixed). Keep "SAF design" on the first and "detailed engineering / drawings" on the second |
| `yangchhak-1` / `yangchhak-2` | Low | The second canonicalises to the first. Correct or remove the duplicate record |
| New articles (section 11) would appear on both domains | High (future) | Before publishing, decide which domain owns articles, and canonicalise them to it |

## 7. Technical SEO implementation

**Verified live on both domains (crawl of all sitemap URLs, 2026-12-08):**
- **Pages:** 84 sitemap URLs return 200, each with a correct self-canonical and exactly one H1.
- **No duplicates:** no duplicate titles or descriptions.
- **Links:** 96 internal links checked, none broken.
- **Redirects:**
  - HTTPS is enforced, with an HTTP → HTTPS 301 from Hostinger.
  - `www.` → non-www is a single 301.
  - `/page` → `/page/` is a single 301 (no chains).
- **404s:** unknown URLs return a real 404 status, with the app's "Page not found" page (`404.html`, set to noindex).
- **robots.txt:** allows everyone, lists AI crawlers explicitly and gives the sitemap address.
- **JavaScript rendering:** Search Console's live test passed ("URL is available to Google", "Page fetch: Successful"). The real Googlebot passes the Hostinger CDN.
- **Images:** responsive WebP copies (srcset) and lazy loading. Every image has alt text (decorative ones have an empty alt).
- **Pagination:** none on the site, so not applicable.

**Core Web Vitals:**
- **CLS:** good (0.01).
- **LCP:** about 3.6 s on an emulated mobile. The picture is preloaded and prioritised, and served as WebP.
- **TBT:** 1.5 s, which drives the mobile score of 59.

The main remaining cost is JavaScript work at start-up: the framer-motion entrance animations and the animated logo. Earlier performance work (PERFORMANCE_REVIEW.md, items P1/M2) listed the next steps:
- pre-render real page HTML;
- replace entrance animations with CSS.

Both change how pages animate, so they need a separate decision.

**Files modified (2026-12-07 and 2026-12-08):**

| File | Change |
|---|---|
| `scripts/build-static-routes.mjs` | Per-page title, description, canonical, robots, Open Graph and Twitter tags, JSON-LD and crawler-readable content; sitemap.xml, robots.txt, llms.txt and 404.html; per-domain builds (`SITE_URL`); project pages self-canonical; duplicate-record handling; RTECHH / RS Associates; foundingDate and opening hours |
| `public/.htaccess` | `ErrorDocument 404`; www → non-www 301; UTF-8 for txt/xml; catch-all rewrite removed (every page has its own file) |
| `scripts/hostinger-zip.ps1` | `-Out` parameter (one zip per domain) |
| `src/data/site.js` | `BRAND_ONE_WORD` (RTECHH), `FORMER_NAME` (RS Associates), footer copyright |
| `src/data/faq.js` (new) | Contact FAQ shared by the page and its structured data |
| `src/pages/ContactPage.jsx` | Uses the shared FAQ; `trackLead('whatsapp_form')` |
| `src/App.jsx` | `/projects/:id` renders the Projects page (the JavaScript redirect is removed) |
| `src/pages/ProjectsPage.jsx` | Opens the project from its own address; per-project tab title; next/close keep the address in step |
| `src/sections/home/HomeProjects.jsx` | Cards link to `/projects/<id>/` |
| `src/components/layout/Header.jsx` | Logo label includes RTECHH |
| `src/components/layout/Footer.jsx`, `src/components/ui/StatValue.jsx`, `src/sections/home/HomeHero.jsx`, `src/sections/home/HomeLifecycle.css` | Accessibility fixes (labels, contrast) |
| `src/lib/firebase.js` | GA4 `generate_lead` events (phone, email, WhatsApp, form) |
| `vite.config.js` | Dev server ignores the deploy zip (file-watcher error) |

## 8. AEO and GEO

- **Entity consistency:** one name everywhere. That's R TECHH, written as RTECHH, formerly RS Associates, with one address, two phone numbers, one email and the founder's name. The same details appear in the footer, structured data, llms.txt and the Business Profile package.
- **Answers:**
  - The Contact page has 4 FAQs built from the site's own data, visible on the page and repeated in FAQPage data. Google only shows FAQ rich results for government and health sites, so treat them as answer content, not a rich-result win.
  - Service pages already open with a one-paragraph answer (their intro) followed by scope lists, features and process steps. That structure suits answer engines.
- **Crawler access:** page content is in the raw HTML, which most AI crawlers need. robots.txt allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others.
  - **Caveat:** Hostinger's CDN answered a request with OpenAI's GPTBot user agent with 429. That may only affect requests that don't come from OpenAI's own servers, as with Googlebot. Check hPanel → CDN for a bot or AI-crawler block setting.
- **llms.txt:** a plain-text company summary (services, 57 projects, countries, FAQ, contact). It's useful for AI tools that read it, but it **isn't a Google ranking factor**.
- **No guarantee:** AI citation isn't guaranteed. These steps remove the technical barriers; mentions on other sites (section 12) matter more.

## 9. Structured data validation

**Google Rich Results Test, `https://rtechh.in/contact/` (2026-12-08):** 3 valid items.
- Breadcrumbs: valid.
- Local business (ProfessionalService): valid. One optional field ("priceRange") isn't filled, because pricing is per project and no verified range exists.
- Organization: valid.

FAQPage is present and valid schema, but it isn't listed, because of Google's FAQ eligibility rule described in section 8.

**Every page carries one `@graph` with stable `@id`s:**
- the company, at `<domain>/#organization`;
- the website, at `#website`;
- the WebPage, with `isPartOf` and `about` links;
- BreadcrumbList on inner pages;
- Service on service pages;
- FAQPage on the Contact page.

The domain in each graph matches the site serving it.

**Not used, on purpose:**
- **Product:** no priced products.
- **Article:** no articles yet.
- **Person page:** the founder is named only inside the organization data.

## 10. Competitor analysis

Research is from public web search. No rank-tracking or backlink tool was available, so their rankings and backlink counts are **not available**.

| Competitor | What they offer | Relevance | Gap / opportunity for RTECHH |
|---|---|---|---|
| [Rgcon Services](https://m.indiamart.com/rgconservices/aboutus.html) (Dwarakanagar, Visakhapatnam; IndiaMART) | Ferro alloy plant design, supply, execution; claims operating since 1994 | **Direct local competitor** (same neighbourhood) | They rank through IndiaMART. RTECHH should list there too, with real project records |
| [Eastern Metec](https://www.indiamart.com/easternmetec/profile.html) (Kolkata) | SAF EPC / turnkey | Direct for EPC | RTECHH's international project list is a differentiator |
| [Thermax](https://websitenp.thermaxglobal.com/industrial-infra/projects-and-energy-solutions/metal-ferro-alloys-plant) | Metal & ferro alloy plant EPC, with an OEM tie-up | Large-company competitor for EPC searches | Hard to outrank on broad terms; target specific long-tail phrases |
| [Tenova Pyromet](https://tenova.com/newsroom/latest-tenova/indias-largest-simn-furnace-switched) | Furnace OEM; Indian projects (SAIL, SMAL near Vizag) | Dominates "SAF design" news results | Not a direct competitor for smaller plants; a possible partner |
| [NPCS / NIIR](https://www.niir.org/consultants/ferro-alloys) | Ferro alloy project reports and consultancy | Competes for informational queries | Educational articles (section 11) can compete here |

## 11. 90-day content calendar

**Prerequisite:** the site has no articles section. Publishing articles needs a small `/insights/` section (a new page type in the same design) plus a decision on which domain owns articles (section 6). Draft articles only from facts your engineers confirm.

| Week | Domain | URL (new unless noted) | Primary keyword | Secondary | Intent | Objective | Suggested title | Internal links |
|---|---|---|---|---|---|---|---|---|
| 1 | both | `/services/metal-recovery-plant/` (expand) | metal recovery plant | slag metal recovery, jigging | commercial | Move from position ~22 to page 1 | (keep) | 2–3 related projects, briquetting |
| 2 | both | `/services/furnace-upgradation/` (expand) | furnace upgrade | furnace retrofitting | commercial | Rank for real queries (position 60–76) | (keep) | Electrode assembly, troubleshooting |
| 3 | main domain | `/insights/what-is-a-submerged-arc-furnace/` | what is a submerged arc furnace | SAF working, electrodes | informational | Answer-engine visibility | What Is a Submerged Arc Furnace and How Does It Work? | Design & engineering service |
| 4 | main domain | `/insights/choosing-saf-capacity/` | how to choose SAF transformer MVA | furnace sizing | informational → commercial | Lead in: plant owners planning capacity | Choosing the Right SAF Capacity (2.6–51 MVA) for Your Ferro Alloy Plant | Design service, Contact |
| 5 | both | `/services/ferro-alloy-epc-contracts/` (expand) | ferro alloy plant EPC contractor India | turnkey SiMn plant | transactional | High-intent page | (keep) | Krishna Power 2 × 45 MVA EPC project |
| 6 | main domain | `/insights/slag-metal-recovery-roi/` | slag metal recovery | jig plant payback | commercial | Support the metal recovery page | Recovering Metal from Ferro Alloy Slag: Process and Payback | Metal recovery service, Giridhan MRP project |
| 7 | both | `/projects/<flagship>/` (case study) | client + capacity | SAF EPC case study | navigational / commercial | Proof for buyers | Case study: 2 × 45 MVA EPC for Krishna Power Utilities | EPC service |
| 8 | main domain | `/insights/briquetting-ferro-alloy-fines/` | briquetting plant for ferro alloy fines | binder, roller press | commercial | Support the briquetting service | Briquetting Ferro Alloy Fines: Plant Layout and Equipment | Briquetting service |
| 9 | both | `/global/` (expand per country, only where real projects exist) | ferro alloy projects Oman / Zambia / Bhutan | | commercial | International buyers | (keep) | Country project pages |
| 10 | main domain | `/insights/saf-commissioning-checklist/` | SAF commissioning | cold commissioning | informational | Answer content | Submerged Arc Furnace Commissioning: A Practical Checklist | Installation & commissioning |
| 11 | main domain | `/insights/sinter-plant-for-ferro-alloys/` | sintering plant design | chrome ore fines | informational | Support the sintering service | Why Ferro Alloy Plants Add Sintering, and How It Is Engineered | Sintering service, Berry Alloys sinter project |
| 12 | both | `/about/` (expand) | rs associates visakhapatnam | RTECHH history | navigational | Brand trust | (keep) | Leadership, Projects |
| 13 | — | Review | | | | Re-check Search Console; choose next quarter's topics from real queries | | |

## 12. Search Console and analytics checklist

| | rtechh.in | rtechh.com |
|---|---|---|
| Verification | Done (DNS TXT, existing) | **Done 2026-12-07** (DNS TXT added via Hostinger; keep the record) |
| Sitemap | `https://rtechh.in/sitemap.xml`, submitted 2026-12-07, 28 URLs read (now 84; Google re-reads it) | `https://rtechh.com/sitemap.xml`, submitted 2026-12-07 |
| Indexing requested | `/` and `/contact/` (2026-12-07) | `/` (2026-12-07) |
| Pages to index | all 84 sitemap URLs | same |
| Pages not to index | `404.html` (noindex); `/projects/yangchhak-2/` (canonical to -1); `?project=`, `?status=` and other query URLs (canonical to their base page) | same |
| Known problems | Home re-crawl pending; old slashless project URLs in the index will consolidate to the `/…/` versions | Home re-crawl pending |
| GA4 | `G-7QE3SJYVXQ` (Firebase, existing) with new `generate_lead` events. **To do:** mark `generate_lead` as a key event in GA4 | same property (both domains report together; filter by hostname) |
| Tag Manager | not needed | not needed |

**Not claimed:** indexing of the home pages isn't confirmed yet. Check URL Inspection in about a week.

## 13. Remaining manual tasks

| Priority | Task | Owner |
|---|---|---|
| Critical | Decide the main domain (section 3) | You |
| High | Update the **existing** Google Business Profile with the website links (package in `docs/google-business-profile/`) | You (the profile owner's account) |
| High | In GA4 (Admin → Events), mark `generate_lead` as a key event | You |
| High | Check hPanel → CDN for an AI-crawler block (GPTBot answered 429) | You |
| High | Listings with real details: IndiaMART, TradeIndia, LinkedIn company page, JustDial (Visakhapatnam) | You |
| High | Link from rsagroups.com to rtechh.in, or redirect it, if it is still yours | You |
| Medium | Check or correct the duplicate yangchhak-2 project record | You |
| Medium | Search Console URL Inspection on both home pages in about a week | You / me |
| Medium | Approve an `/insights/` section before the content calendar starts | You |
| Low | Bing Webmaster Tools: import both sites from Search Console | You |

## 14. Monitoring plan

| When | Check | Where | Target |
|---|---|---|---|
| Weekly (first month) | Home pages indexed; coverage errors | Search Console → URL Inspection, Pages | Both home pages "URL is on Google" |
| Weekly | Brand queries ("rtechh", "rs associates") | Search Console → Performance → query contains | Impressions appear within 2–4 weeks |
| Monthly | Non-brand positions: metal recovery plant, furnace upgrade, EPC | Performance → Queries | Metal recovery on page 1 |
| Monthly | Leads by page and method | GA4 → Events → `generate_lead` (method, page_path) | Baseline first month, then grow |
| Monthly | Core Web Vitals | Search Console → Core Web Vitals (once there is traffic); Lighthouse | Mobile LCP under 2.5 s |
| Quarterly | Re-run the crawl (titles, canonicals, links), structured data test, keyword map review | This report's checks | No regressions |

---

*Sources for competitor facts: the linked pages above (vendor and directory pages; claims are self-reported).*
