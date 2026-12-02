// Home page content.
// SOURCE: https://rsagroups.com/home — every heading, paragraph, figure and caption
// below is taken word for word from that page. Nothing has been added or invented.
// The only change: the company name is written as R TECHH (see BRAND).

export const BRAND = 'R TECHH'
export const TAGLINE = 'DESIGN • ENGINEERING • CONSTRUCTION'

/* ---------------------------------------------------------------- navigation */
export const NAV = [
  { label: 'HOME', to: '/' },
  { label: 'ABOUT', to: '/about' },
  {
    label: 'SERVICES',
    to: '/services',
    children: [
      { label: 'FERRO ALLOY DESIGN & ENGINEERING', to: '/services/ferro-alloy-design-engineering' },
      { label: 'HEAVY STEEL FABRICATION & ERECTION', to: '/services/heavy-steel-fabrication-erection' },
      { label: 'HEAVY EQUIPMENT FABRICATION/SUPPLY VIZAG', to: '/services/heavy-equipment-fabrication-supply-vizag' },
      { label: 'FERRO ALLOY EPC CONTRACTS', to: '/services/ferro-alloy-epc-contracts' },
      { label: 'BRIQUETTING PLANTS', to: '/services/briquetting-plants' },
      { label: 'SINTERING PLANTS', to: '/services/sintering-plants' },
      { label: 'METAL RECOVERY PLANTS', to: '/services/metal-recovery-plant' },
      { label: 'O&M SERVICES', to: '/services/om-services' },
      { label: 'PROJECT MANAGEMENT SERVICES', to: '/services/project-management-services' },
    ],
  },
  {
    label: 'PROJECTS',
    to: '/projects',
    children: [
      { label: 'ON GOING', to: '/projects?status=ongoing' },
      { label: 'UP COMING', to: '/projects?status=upcoming' },
      // (Commissioned was taken out of the menu on request)
    ],
  },
  { label: 'ENGINEERING', to: '/engineering' },
  { label: 'GALLERY', to: '/gallery' },
  { label: 'GLOBAL', to: '/global' },
  { label: 'CONTACT', to: '/contact' },
]

/* Menu dropdowns (desktop): white rounded lists under SERVICES and PROJECTS, each
   row with a small symbol; the page you're on (and the row you point at) shows in
   soft orange. `icon` picks the symbol in NavDrop.jsx. */
export const SERVICES_DROP = [
  { label: 'All Services', to: '/services', icon: 'all' },
  { label: 'Ferro Alloy Design & Engineering', to: '/services/ferro-alloy-design-engineering', icon: 'design' },
  { label: 'Heavy Steel Fabrication & Erection', to: '/services/heavy-steel-fabrication-erection', icon: 'steel' },
  { label: 'Heavy Equipment Fabrication/Supply — Vizag', to: '/services/heavy-equipment-fabrication-supply-vizag', icon: 'equipment' },
  { label: 'Ferro Alloy EPC Contracts', to: '/services/ferro-alloy-epc-contracts', icon: 'epc' },
  { label: 'Briquetting Plants', to: '/services/briquetting-plants', icon: 'briquetting' },
  { label: 'Sintering Plants', to: '/services/sintering-plants', icon: 'sintering' },
  { label: 'Metal Recovery Plants', to: '/services/metal-recovery-plant', icon: 'recovery' },
  { label: 'O&M Services', to: '/services/om-services', icon: 'om' },
  { label: 'Project Management Services', to: '/services/project-management-services', icon: 'pmc' },
]
export const PROJECTS_DROP = [
  { label: 'All Projects', to: '/projects', icon: 'all' },
  { label: 'On Going', to: '/projects?status=ongoing', icon: 'ongoing' },
  { label: 'Up Coming', to: '/projects?status=upcoming', icon: 'upcoming' },
  // (Commissioned was taken out of the menu on request)
]

/* Services mega menu (desktop, no longer shown — the header uses SERVICES_DROP): the nine services and the core capabilities in four
   groups; pointing at a group on the left shows its services and capabilities in
   the middle and four real site photographs on the right. Every page is linked. */
export const SERVICES_MENU = [
  {
    label: 'Design & Engineering',
    services: [
      { label: 'Ferro Alloy Design & Engineering', to: '/services/ferro-alloy-design-engineering' },
      { label: 'Project Management Services', to: '/services/project-management-services' },
    ],
    capabilities: [
      { label: 'Basic & Detailed Design', to: '/services/basic-detailed-design' },
      { label: 'Furnace Engineering', to: '/services/furnace-engineering' },
      { label: 'Technical Troubleshooting', to: '/services/troubleshooting' },
      { label: 'Project Monitoring & Coordination', to: '/services/project-monitoring' },
    ],
    photos: ['/assets/ferro-alloy/saf-electrode-cooling-tubes-hd.jpg', '/assets/ferro-alloy/saf-transformer-substation-hd.jpg', '/assets/ferro-alloy/saf-furnace-plant-structure-hd.jpg', '/assets/industry/site_crane_erection.jpg'],
  },
  {
    label: 'Fabrication & Supply',
    services: [
      { label: 'Heavy Steel Fabrication & Erection', to: '/services/heavy-steel-fabrication-erection' },
      { label: 'Heavy Equipment Fabrication/Supply — Vizag', to: '/services/heavy-equipment-fabrication-supply-vizag' },
    ],
    capabilities: [
      { label: 'Equipment Supply', to: '/services/equipment-supply' },
      { label: 'Electrode Assembly Components', to: '/services/electrode-assembly' },
      { label: 'Quality Assurance & Testing', to: '/services/qa-qc-inspection' },
    ],
    photos: ['/assets/ferro-alloy/plate-rolling-furnace-shell-hd.jpg', '/assets/industry/workshop_plate_rolling_cnc.jpg', '/assets/ferro-alloy/saf-electrode-contact-clamps-hd.jpg', '/assets/industry/saf-structural-erection-hd.jpg'],
  },
  {
    label: 'EPC & Plants',
    services: [
      { label: 'Ferro Alloy EPC Contracts', to: '/services/ferro-alloy-epc-contracts' },
      { label: 'Briquetting Plants', to: '/services/briquetting-plants' },
      { label: 'Sintering Plants', to: '/services/sintering-plants' },
      { label: 'Metal Recovery Plants', to: '/services/metal-recovery-plant' },
    ],
    capabilities: [
      { label: 'Complete EPC Projects', to: '/services/epc-projects' },
      { label: 'Plant Construction & Erection', to: '/services/construction-erection' },
      { label: 'Installation & Commissioning', to: '/services/installation-commissioning' },
    ],
    photos: ['/assets/industry/simn-plant-hd.jpg', '/assets/industry/sinter-plant-crane-hd.jpg', '/assets/briquetting/briquetting-plant-structure-hd.jpg', '/assets/industry/fecr-smelting-plant-hd.jpg'],
  },
  {
    label: 'Operations',
    services: [{ label: 'O&M Services', to: '/services/om-services' }],
    capabilities: [{ label: 'Furnace Upgradation & Renovation', to: '/services/furnace-upgradation' }],
    photos: ['/assets/industry/saf-furnace-tapping-hd.jpg', '/assets/ferro-alloy/saf_electrode_slipping_device.jpg', '/assets/industry/dust-collector-hoppers-hd.jpg', '/assets/industry/furnace-building-crane-hd.jpg'],
  },
]

/* ---------------------------------------------------------------------- hero */
export const HERO = {
  eyebrow: 'FOUNDED DECEMBER 2011',
  title: BRAND,
  tagline: TAGLINE,
  text: 'Specialized engineering and execution for Submerged Electric Arc Furnaces (SAF) and Ferro Alloy Smelting Plants.',
  // checked points: R TECHH's own facts (hero text and the technical metrics)
  points: [
    'Specialized engineering for SAF & Ferro Alloy smelting plants',
    'SAF design experience from 2.6 to 51 MVA',
    'End-to-end capability, concept to commissioning',
  ],
  actions: [
    { label: 'About Us', to: '/about', primary: true },
    { label: 'Our Services', to: '/services' },
  ],
}

/* Hero background photographs (R TECHH's own project photos; captions from the gallery data).
   The hero text itself is HERO above and does not change between photographs. */
export const HERO_SLIDES = [
  // the client's HD photo of the furnace building and crane bay (2026-11-25): the
  // earlier first photo, /media/workshop-hall.jpg (1600 × 1000), looked blurred on
  // phones, where the header shows an enlarged upright cut of it
  { image: '/assets/epc-plant-hall-hd.jpg', caption: 'Furnace building & overhead crane bay' },
  { image: '/assets/industry/simn-plant-hd.jpg', caption: '4 × 22.50 MVA SiMn Plant · Atchuthapuram' },
  { image: '/assets/industry/fecr-smelting-plant-hd.jpg', caption: '5 × 9.0 MVA FeCr Plant · Smelting complex' },
  { image: '/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_9.32.20_AM.png', caption: 'Site operations · Real site photo' },
  { image: '/assets/industry/sinter-plant-crane-hd.jpg', caption: '100 TPH Sinter Plant · Berry Alloys project' },
]

/* Hero media slot.
   `video` is empty for now: the cinematic 3D film will be dropped in later.
   To integrate it, put the file in /public/media and set e.g.
     video: '/media/hero-3d.mp4'
   Nothing else on the page needs to change. `poster` stays as the still frame
   shown while the film loads and for visitors who prefer reduced motion. */
export const HERO_MEDIA = {
  video: '',
  poster: '/assets/epc-plant-hall-hd.jpg',
  posterAlt: 'Submerged arc furnace building with overhead crane and steel structure',
  showPlaceholderNote: false, // "3D film placeholder" card on the hero; set true to show it
}

/* ------------------------------------------------------------------- metrics */
export const METRICS = {
  year: '2011',
  label: 'ENGINEERING PRECISION & EXECUTION',
  heading: 'TECHNICAL METRICS & EXPERIENCE',
  items: [
    { kind: 'range', from: 2.6, to: 51, unit: 'MVA', caption: 'SAF Design Experience Range' },
    { kind: 'count', to: 20, suffix: '+', unit: 'Years', caption: 'Expertise Across Last Two Decades' },
    { kind: 'text', text: 'Concept → Comm.', caption: 'End-to-End Project Capability' },
    { kind: 'text', text: 'India + Intl', caption: 'Global Project Experience' },
  ],
}

/* --------------------------------------------------------------------- about */
export const ABOUT = {
  label: 'WHO WE ARE',
  headingLines: ['ENGINEERING', 'EXPERIENCE', 'BUILT AROUND', 'EXECUTION.'],
  paragraphs: [
    // asked for (2026-11-26): "We entered as RS Associates in the Ferro World", the
    // rest of the sentence as it was
    `We entered as RS Associates in the Ferro World with expertise in Design, Detailed Engineering, Troubleshooting, Installation and Commissioning of Submerged Electric Arc Furnaces for the production of Ferro Alloys.`,
    `Founded by Mr. Ramesh in December 2011, ${BRAND} provides project support from design consultation and engineering through equipment supply, installation, commissioning and performance demonstration. Managing a team of experienced technocrats, ${BRAND} ensures quality assurance and micro-level project monitoring across every stage of fabrication and plant construction.`,
  ],
  link: { label: `ABOUT ${BRAND.toUpperCase()}`, to: '/about' },
  // simple layout: title-case heading and three points, all from the paragraphs above
  title: 'Engineering Experience Built Around Execution.',
  points: ['Design & Detailed Engineering', 'Installation & Commissioning', 'Quality Assurance & Project Monitoring'],
  // short rounded chips beside the photo — the services named in the first paragraph
  chips: ['Design', 'Detailed Engineering', 'Troubleshooting', 'Installation', 'Commissioning'],
  // order follows the numbering printed on the slides (01–04)
  slides: [
    { tag: 'SAF FURNACE', index: '01', area: 'CORE ENGINEERING', title: 'Submerged Electric Arc Furnace', src: '/assets/industry/saf-furnace-tapping-hd.jpg', alt: 'Submerged Electric Arc Furnace Design' },
    { tag: 'SITE ERECTION', index: '02', area: 'EPCM EXECUTION', title: `${BRAND} On-Site Project Team`, src: '/media/site-crane-erection.jpg', alt: `${BRAND} project team on site` },
    { tag: 'WORKSHOP', index: '03', area: 'FABRICATION CAPACITY', title: 'Hood fabrication', src: '/media/plate-rolling.jpg', alt: '25mm Plate Rolling & CNC Cutting' },
    { tag: 'PLANT EPC', index: '04', area: 'TURNKEY PROJECTS', title: 'Ferro Alloy & Sinter Plant Construction', src: '/assets/industry/sinter-plant-crane-hd.jpg', alt: 'Berry Alloys Sintering Plant' },
  ],
}

/* ------------------------------------------------------------------- process */
export const PROCESS = {
  label: 'OUR PROCESS',
  heading: 'DESIGN, ENGINEERING & EPC CAPABILITIES',
  text: 'Step-by-step specialized engineering & execution capabilities for Submerged Electric Arc Furnace (SAF) projects.',
  link: { label: 'EXPLORE ALL CAPABILITIES', to: '/services' },
  steps: [
    {
      step: '01', category: 'DESIGN', title: 'Basic & Detailed Design',
      description: 'Complete engineering calculations, plant layout drawings, structural steel design, electrical system design, raw material handling systems, and custom furnace engineering drawings for SAF projects.',
      // an R TECHH engineer drawing a furnace building's steel structure (own office photo)
      image: '/assets/office/office-cad-structure-hd.jpg',
      tint: '#e2edf6', // light sky blue, from the photo
    },
    {
      step: '02', category: 'FURNACE ENGINEERING', title: 'Furnace Engineering',
      description: 'Specialized engineering for Submerged Electric Arc Furnaces (SAF) ranging from 2.6 MVA to 30+ MVA capacity — including sizing, refractory layout, shell optimization, transformer selection, and thermal performance analysis.',
      image: '/assets/industry/saf-furnace-tapping-hd.jpg',
      focus: '50% 38%', // portrait photo: keep the furnace glow and ladle in the wide frame
      tint: '#fbe8d0', // molten amber glow
    },
    {
      step: '03', category: 'PROCUREMENT', title: 'Equipment Supply',
      description: 'Precision procurement and supply of heavy plant machinery, bought-out auxiliaries, structural frames, transformer interfaces, cooling systems, and custom SAF auxiliary equipment.',
      // heavy plant machinery: the double roller press
      image: '/assets/briquetting/high-pressure-roller-press-hd.jpg',
      tint: '#e3edf5', // blue machinery and sky
    },
    {
      step: '04', category: 'ELECTRODE', title: 'Electrode Assembly Components',
      description: 'Highest quality fabrication and supply of electrode columns, contact shoes, pressure rings, hydraulic slipping devices, bus tubes, and electrode lifting mechanisms.',
      // electrode columns with contact clamps
      image: '/assets/ferro-alloy/saf-electrode-contact-clamps-hd.jpg',
      focus: '50% 40%',
      tint: '#f0e6dc', // copper and steel
    },
    {
      step: '05', category: 'ERECTION', title: 'Construction & Erection',
      description: 'Micro-monitored civil construction, heavy structural steel erection, site assembly, and installation of all mechanical and electrical systems by experienced technocrats.',
      image: '/assets/industry/saf-structural-erection-hd.jpg',
      tint: '#e4ecf1', // steel and open sky
    },
    {
      step: '06', category: 'COMMISSIONING', title: 'Installation & Commissioning',
      description: 'End-to-end installation, cold trial testing, hot commissioning, electrode baking supervision, and performance guarantee parameter demonstrations under actual operating conditions.',
      // the installed furnace inside its blue structure
      image: '/assets/ferro-alloy/saf-furnace-plant-structure-hd.jpg',
      focus: '50% 50%',
      whole: true, // upright photo shown whole, not cropped (asked for, 2026-12-01: "zoom out")
      tint: '#dbe9f5', // blue furnace structure
    },
    {
      step: '07', category: 'QA / QC', title: 'Quality Assurance & Testing',
      description: 'Rigorous inspection of bought-out components, shop fabrication quality, electrode column assembly verification, ultrasonic weld testing, and comprehensive site quality control protocols.',
      image: '/media/plate-rolling.jpg',
      focus: '50% 45%',
      tint: '#f5e8d8', // warm plate steel
    },
    {
      step: '08', category: 'UPGRADATION', title: 'Furnace Upgradation & Troubleshooting',
      description: 'Rebuilding existing furnaces, shell modifications, transformer upgrade engineering, capacity enhancement analysis, and expert technical troubleshooting for operational SAF units.',
      // an operating ferro alloy plant
      image: '/assets/industry/simn-plant-hd.jpg',
      tint: '#dfebf3', // blue plant and sky
    },
  ],
}

/* ----------------------------------------------------------------- lifecycle */
export const LIFECYCLE = {
  label: 'OUR EXECUTION LIFECYCLE',
  heading: 'CONCEPT TO COMMISSIONING',
  // (simple words, asked for; was "Structured 11-stage project workflow ensuring
  // precision, quality assurance, and timely execution.")
  text: 'Five steps from your first enquiry to a running plant.',
  image: '/assets/industry/saf-structural-erection-hd.jpg',
  imageAlt: 'Concept to Commissioning Industrial Plant Execution Lifecycle',
  // each stage: its name, one line about it, and the checklist of what is done in it
  // (worded from the site's own service descriptions). Only the five main stages are
  // kept (asked for, like the example picture's five rows); removed: Design & Layout,
  // Procurement, Quality Inspection, Plant Construction, Installation, Performance
  // Guarantee.
  stages: [
    {
      title: 'Client Requirement',
      text: 'Every project starts with a clear picture of the product, the furnace capacity and the site.',
      points: [
        'Enquiry with product, furnace capacity (MVA) and site details',
        'Study of raw materials, power supply and site conditions',
        'Techno-commercial proposal and budgetary costing',
        'Order confirmation and project kick-off',
      ],
    },
    {
      title: 'Detailed Engineering',
      text: 'Complete engineering calculations turn the layout into drawings ready for fabrication.',
      points: [
        'Engineering calculations and structural steel design',
        'Furnace sizing, refractory layout and shell design',
        'Transformer selection and electrical system design',
        'Fabrication and construction drawings for approval',
      ],
    },
    {
      title: 'Fabrication & Supply',
      text: 'Heavy fabrication in our Vizag workshop, supplied to site complete.',
      points: [
        'Electrode columns, contact shoes and pressure rings',
        'Hydraulic slipping devices and electrode lifting mechanisms',
        'Bus tubes, furnace shell and heavy structural steel',
        'Packing and dispatch to site',
      ],
    },
    {
      title: 'Structural Erection',
      text: 'Heavy structural steel goes up in sequence, ready for the equipment.',
      points: [
        'Heavy structural steel erection',
        'Furnace building, floors and platforms',
        'Site assembly by experienced technocrats',
        'Alignment and level checks',
      ],
    },
    {
      title: 'Commissioning',
      text: 'The furnace is brought into production under the supervision of our engineers.',
      points: [
        'Pre-commissioning checks',
        'Electrode baking supervision',
        'Hot commissioning',
        'Support to the operating team during start-up',
      ],
    },
  ],
}

/* ------------------------------------------------------------------ products */
export const PRODUCTS = {
  label: 'SPECIALIZED METALLURGICAL EXPERTISE',
  heading: 'Ferro Alloy Products & SAF',
  intro: 'Furnace design, engineering and plant execution for ferro alloy and SAF plants.',
  cardLabel: 'FERRO ALLOY PRODUCT',
  // each alloy has a real R TECHH site photo (representative of the work, not of that alloy's plant).
  // `points`: counted from the project list (data/projects.js: projects, MVA range, countries);
  // Pig Iron has no listed projects, so its points are the SAF design work (pages.js engineering)
  items: [
    { name: 'HC FeCr', full: 'Ferro Chrome', text: 'High Carbon Ferro Chrome SAF design & plant execution expertise.', points: ['18 Ferro Chrome furnace projects', 'Furnaces from 5 to 30 MVA', 'India, Zambia and Dubai'], image: '/assets/industry/saf-furnace-tapping-hd.jpg', alt: 'Submerged arc furnace tapping molten metal', focus: '50% 30%' },
    { name: 'HC FeMn', full: 'Ferro Manganese', text: 'High Carbon Ferro Manganese smelting furnace design and consultancy.', points: ['18 Ferro Manganese furnace projects', 'Furnaces from 5.5 to 22.5 MVA', 'India, Egypt, Bhutan and Zambia'], image: '/assets/ferro-alloy/saf-furnace-plant-structure-hd.jpg', alt: 'Submerged arc furnace inside its steel plant structure', focus: '50% 55%' },
    { name: 'HC SiMn', full: 'Silico Manganese', text: 'Silico Manganese furnace design up to 22.5 MVA and 30 MVA capacities.', points: ['27 Silico Manganese furnace projects', 'Projects in 7 countries', 'India, Oman, Egypt, Georgia and more'], image: '/assets/industry/simn-plant-hd.jpg', alt: '4 x 22.50 MVA SiMn plant, Atchuthapuram', focus: '50% 50%' },
    { name: 'FeSi', full: 'Ferro Silicon', text: 'Ferro Silicon smelting plant engineering and high-capacity SAF projects.', points: ['12 Ferro Silicon furnace projects', 'Furnaces from 6 to 51 MVA', 'India, Bhutan, Bangladesh and Zambia'], image: '/assets/ferro-alloy/saf-electrode-contact-clamps-hd.jpg', alt: 'SAF electrode contact clamps and pressure rings', focus: '50% 40%' },
    { name: 'Pig Iron', full: 'SAF Smelting', text: 'Pig Iron submerged electric arc furnace engineering & consultation.', points: ['SAF core design and hearth power density', 'Electrode pitch circle and transformer taps', 'Engineering and consultation support'], image: '/assets/ferro-alloy/saf-electrode-cooling-tubes-hd.jpg', alt: 'SAF electrode columns with cooling water tubes', focus: '50% 45%' },
  ],
}

/* ------------------------------------------------------------------ projects */
export const PROJECTS = {
  label: 'PROVEN PORTFOLIO',
  heading: 'FEATURED PROJECT EXPERIENCE',
  link: { label: 'VIEW ALL PROJECTS', to: '/projects' },
  detailLabel: 'VIEW DETAILS',
  // `image` is a representative R TECHH work photo matched to the scope of work,
  // not a photograph of that client's site — replace with real project photos when available
  items: [
    { status: 'ONGOING', type: 'DESIGN & EQUIPMENT', location: 'Wadapally, India', client: 'M/s MAHA THERMAL POWER PVT LTD', capacity: '4 × 18.00 MVA', alloy: 'FeSi', scope: 'Design & Consultancy, Electrode Assembly Supply', image: '/assets/ferro-alloy/saf-electrode-contact-clamps-hd.jpg', focus: '50% 40%' },
    { status: 'ONGOING', type: 'DESIGN', location: 'West Bengal, India', client: 'M/s SUPER SMELTERS LIMITED', capacity: '2 × 13.50 MVA', alloy: 'FeCr', scope: 'Design & Consultation', image: '/assets/ferro-alloy/saf-furnace-plant-structure-hd.jpg', focus: '50% 45%' },
    { status: 'ONGOING', type: 'EXECUTION', location: 'Bokaro, India', client: 'M/s SHREE BHOLEY ALLOYS PVT LTD', capacity: '2 × 15.00 MVA', alloy: 'SiMn / FeMn', scope: 'Design, Consultation & Fabrication, Execution', image: '/assets/industry/saf-structural-erection-hd.jpg' },
    { status: 'ONGOING', type: 'DESIGN', location: 'Egypt', client: 'M/s WILLOW FERRO ALLOYS EGYPT LLC', capacity: '1 × 12.00 MVA', alloy: 'SiMn / FeMn', scope: 'Design & Consultation', image: '/assets/industry/saf-furnace-tapping-hd.jpg', focus: '50% 35%' },
    { status: 'ONGOING', type: 'DESIGN', location: 'Bokaro, India', client: 'M/s OM SHIVAY STEEL & POWER PVT LTD', capacity: '1 × 18.00 MVA', alloy: 'SiMn', scope: 'Design & Consultation', image: '/assets/ferro-alloy/saf-electrode-cooling-tubes-hd.jpg', focus: '50% 45%' },
    { status: 'ONGOING', type: 'DESIGN & EQUIPMENT', location: 'Jharkhand, India', client: 'M/s GAJANAN FERRO PVT LTD', capacity: '2 × 30.00 MVA', alloy: 'FeCr', scope: 'Design & Consultancy, Electrode Assembly Supply', image: '/assets/ferro-alloy/saf_electrode_slipping_device.jpg', focus: '50% 45%' },
  ],
}

/* ------------------------------------------------------------------- gallery */
export const GALLERY = {
  label: '100% REAL INDUSTRIAL OPERATIONS',
  heading: 'OUR WORKSHOP & PLANT SITES',
  text: `Authentic photos of ${BRAND} heavy fabrication workshop, submerged arc furnace site erections, 25mm plate rolling, CNC cutting machinery, and completed ferro alloy plant complexes.`,
  link: { label: 'VIEW COMPLETE REAL PHOTO GALLERY', to: '/gallery' },
  lightboxNote: `REAL ${BRAND.toUpperCase()} SITE PHOTO`,
  // image/caption pairing is exactly as published on the source page
  items: [
    { tag: 'VISAKHAPATNAM WORKSHOP', title: 'Heavy Fabrication Bay', text: 'Equipped with 30x 400A & 15x 600A welding machines and overhead crane bays.', src: '/assets/industry/furnace-building-crane-hd.jpg', alt: `${BRAND} Heavy Fabrication Bay with overhead crane` },
    { tag: 'SAF FURNACE CORE', title: 'Submerged Arc Furnace', text: 'Heavy electrode column, pressure rings & tapping floor execution.', src: '/assets/industry/saf-furnace-tapping-hd.jpg', alt: 'SAF Submerged Arc Furnace Core', focus: '50% 35%' },
    { tag: 'BERRY ALLOYS PROJECT', title: '100 TPH Sinter Plant', text: 'Turnkey engineering, equipment supply and commissioning in Bobbili, AP.', src: '/assets/industry/sinter-plant-crane-hd.jpg', alt: 'Berry Alloys 100 TPH Sinter Plant' },
    { tag: 'SITE ERECTION PHASE', title: 'Heavy Crane Operations', text: '14MT Hydra cranes and heavy mobile crane erection of furnace building framework.', src: '/assets/industry/saf-structural-erection-hd.jpg', alt: 'Mobile crane erecting the furnace building framework' },
    { tag: 'WORKSHOP MACHINERY', title: '25mm Heavy Plate Rolling', text: '12mm and 25mm plate rolling machines for heavy furnace shells & ducts.', src: '/assets/ferro-alloy/plate-rolling-furnace-shell-hd.jpg', alt: 'Plate rolling machine forming a furnace shell', focus: '50% 45%' },
    { tag: 'SMELTING COMPLEX', title: '5 x 9.0 MVA FeCr Plant', text: 'Complete plant design, detailed engineering, consultation and execution.', src: '/assets/industry/fecr-smelting-plant-hd.jpg', alt: '5x9 MVA FeCr Smelting Plant' },
    { tag: 'ATCHUTHAPURAM SITE', title: '4 x 22.50 MVA SiMn Plant', text: 'Design, engineering, equipment supply and complete site execution.', src: '/assets/industry/simn-plant-hd.jpg', alt: 'Rajadhi Raj Ferro Plant' },
    { tag: 'ENVIRONMENTAL SYSTEMS', title: 'Dust Collector & Ducting', text: 'Heavy gas cleaning, baghouses, cyclone separators & chimney stacks.', src: '/assets/industry/dust-collector-hoppers-hd.jpg', alt: 'Sinter Plant Dust Collection System' },
  ],
}

/* ----------------------------------------------------------------------- cta */
export const CTA = {
  label: "LET'S BUILD TOGETHER",
  heading: 'READY TO EXECUTE YOUR INDUSTRIAL PROJECT?',
  text: `Partner with ${BRAND} for end-to-end Turnkey Plant Erection, Civil Engineering, and Structural Steel Execution.`,
  // real R TECHH site photo: steel erection with the crane on the right, open on the left for the text
  image: '/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_9.46.13_AM.jpeg',
  actions: [
    { label: 'EXPLORE OUR CAPABILITIES', to: '/services', primary: true },
    { label: 'VIEW PROJECTS', to: '/projects' },
  ],
}

/* -------------------------------------------------------------------- footer */
export const FOOTER = {
  summary: `${BRAND} provides Design, Detailed Engineering, Troubleshooting, Equipment Supply, Construction, Installation and Commissioning solutions for Ferro Alloy plants and Submerged Electric Arc Furnace projects.`,
  contactHeading: 'CONTACT US',
  email: 'rsassociateseng@gmail.com',
  phones: ['+91 9000144777', '+91 9963834039'],
  address: '#Door No. 47-9-19, Flat No. 302, Second Floor, Sai Grace, Dwarakanagar 3rd Lane, Visakhapatnam - 530016, AP, India',
  whatsapp: 'https://wa.me/919000144777',
  navHeading: 'NAVIGATION',
  links: [
    { label: 'Basic & Detailed Design', to: '/services/basic-detailed-design' },
    { label: 'Furnace Engineering', to: '/services/furnace-engineering' },
    { label: 'Equipment Supply', to: '/services/equipment-supply' },
    { label: 'Plant Erection & Construction', to: '/services/construction-erection' },
    { label: 'Installation & Commissioning', to: '/services/installation-commissioning' },
    { label: 'Furnace Upgradation', to: '/services/furnace-upgradation' },
    { label: 'QA / QC Inspection', to: '/services/qa-qc-inspection' },
    { label: 'Complete EPC Projects', to: '/services/epc-projects' },
  ],
  copyright: `© 2026 ${BRAND}. All Rights Reserved.`,
  motto: [], // removed at the client's request ("Think Ferro • Think Future")
  credit: { label: 'Website developed by', name: 'SHM Technologies', href: 'https://shmtechnologies.com' },
}

/* Routes that exist but are intentionally blank for now. */
export const BLANK_PAGES = [
  { path: '/about', title: 'ABOUT' },
  { path: '/services', title: 'SERVICES' },
  { path: '/projects', title: 'PROJECTS' },
  { path: '/engineering', title: 'ENGINEERING' },
  { path: '/gallery', title: 'GALLERY' },
  { path: '/contact', title: 'CONTACT' },
]
