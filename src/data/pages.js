// Content for the About, Engineering, Gallery and Contact pages.
// SOURCE: rsagroups.com about.html, insights.html, gallery.html, contact.html,
// thinking-rs.html and thinking-future.html — text verbatim, company name → R TECHH.
import { BRAND } from './home.js'

/* ================================ ABOUT ================================ */
export const ABOUT_PAGE = {
  eyebrow: 'ABOUT OUR FIRM',
  title: `ABOUT ${BRAND.toUpperCase()}`,
  intro: 'Design, Detailed Engineering, Troubleshooting, Equipment Supply, Construction, Installation and Commissioning solutions for Ferro Alloy plants and Submerged Electric Arc Furnace projects.',
  // the client's HD version of this photo (2026-11-25); the five old copies of it
  // (1279 × 720) are in backups/site-team-old-2026-11-25
  heroImage: '/assets/site-team-drawing-wide-hd.jpg', // wide: computers and tablets
  heroImagePhone: '/assets/real_rsa/heavy_vessel_fabrication.jpg', // upright: phones
  heroAlt: 'R TECHH engineers reviewing drawings on site',
  positioning: {
    label: 'ENGINEERING EXCELLENCE & INDUSTRY POSITIONING',
    paragraphs: [
      `To scale the heights of excellence and provide best-of-breed Design, Detailed Engineering, troubleshooting solutions, and superior quality Smelting technology for the Ferro Alloy Industry, ${BRAND} entered the Ferro World with wide experience and expertise in designing and installation with latest concepts.`,
      `${BRAND} has an expert team in Design, Detailed Engineering, Troubleshooting, Installation and Commissioning of Submerged Electric Arc Furnaces (SAF) for the production of Ferro Alloys, managed by a group of well-experienced experts in the field of Design and Execution of projects since the last two decades.`,
      `Founded by Mr. Ramesh as a proprietary firm in December 2011 in Visakhapatnam, Andhra Pradesh, ${BRAND} caters to Ferro Alloy plants, rolling mills, briquetting plants, and sintering plant units. Mr. Ramesh is an Esteemed Member of Institution of Engineers (MIE), Chartered Engineer [C Engg(I)], Fellow in Institution of Valuers (FIV), and Competent Person under the Factories Act in Andhra Pradesh.`,
    ],
    image: '/assets/industry/saf-furnace-tapping-hd.jpg',
    imageAlt: 'Submerged Electric Arc Furnace tapping floor',
    // what the section shows: the three paragraphs above retold as one short, plain
    // paragraph (same facts, simpler words); **…** marks the key facts shown in bold
    summary:
      `${BRAND} designs **Submerged Electric Arc Furnaces (SAF)** for the Ferro Alloy industry and handles each project from design to commissioning. ` +
      `The company was started by **Mr. Ramesh** in **December 2011** in **Visakhapatnam, Andhra Pradesh**. ` +
      `Our team has **more than 20 years of experience** in furnace design, detailed engineering, troubleshooting, installation and commissioning. ` +
      `We work with Ferro Alloy plants, rolling mills, briquetting plants and sintering plants. ` +
      `Mr. Ramesh is a **Chartered Engineer**, a Member of the Institution of Engineers, a Fellow of the Institution of Valuers, and a Competent Person under the Factories Act in Andhra Pradesh.`,
    // phones show this short version instead (asked for: no long text on mobile)
    summaryShort:
      `${BRAND} designs **Submerged Electric Arc Furnaces (SAF)** for the Ferro Alloy industry, from design to commissioning. ` +
      `Started by **Mr. Ramesh** in **December 2011** in **Visakhapatnam**.`,
    // site photos the card beside the paragraph steps through
    photos: [
      // R TECHH's own office (photo from the client, 2026-11; every office photo is
      // used in one place only on the whole site)
      { image: '/assets/office/office-team-row.jpg', imageAlt: 'Our design & engineering team at work' },
      { image: '/assets/industry/saf-furnace-tapping-hd.jpg', imageAlt: 'Submerged Electric Arc Furnace tapping floor' },
      { image: '/assets/industry/saf-structural-erection-hd.jpg', imageAlt: 'Multi-Tier Frame Erection' },
      { image: '/assets/industry/fecr-smelting-plant-hd.jpg', imageAlt: '5 x 9.0 MVA FeCr Plant' },
      { image: '/assets/industry/furnace-building-crane-hd.jpg', imageAlt: 'Workshop Heavy Bay' },
    ],
  },
  highlights: {
    label: 'SAF SMELTING TECHNOLOGY',
    title: 'KEY HIGHLIGHTS',
    items: [
      'SAF Design Experience Range: 2.60 MVA to 51.00 MVA',
      'Products: HC FeCr, HC FeMn, HC SiMn, FeSi, Pig Iron',
      'Concept to Commissioning end-to-end execution',
      'Micro-level project monitoring & quality control',
      'Precision Electrode Assembly component fabrication',
      'Project experience across India, Oman, Zambia, Dubai, Bhutan, Georgia, Bangladesh, and Egypt',
    ],
  },
  // worded as in the client's design for this section (asked for: like that picture)
  legacy: {
    label: 'OUR JOURNEY',
    title: 'Milestones of Engineering Excellence',
    text: 'A journey of growth, innovation, and trusted project delivery in the industrial and engineering sector.',
    items: [
      { year: '2011', icon: 'founded', title: 'Organisation Founded', text: '2 × 9.0 MVA furnace project' },
      { year: '2017', icon: 'equipment', title: 'Equipment Supply', text: 'First Furnace Equipment Supply Order' },
      { year: '2019', icon: 'epc', title: 'First EPC', text: 'First EPC Order' },
      { year: '2021', icon: 'export', title: 'Export EPC', text: 'Second EPC Order – For Export' },
      { year: '2022', icon: 'design', title: 'Major Design', text: '4 × 22.5 MVA + 4 × 33 MVA' },
      { year: '2023', icon: 'order', title: 'EPC Order', text: '2 × 36 MVA' },
      { year: '2025', icon: 'growth', title: 'Design & Equipment', points: ['2 × 51 MVA design + furnace equipment', 'First Indian LT compensation system', 'Power generation using WHRB'] },
    ],
  },
  leadership: {
    label: 'LEADERSHIP & ORGANIZATIONAL STRUCTURE',
    title: 'OUR ENGINEERING DISCIPLINES',
    pillars: [
      { name: 'Mechanical Engineering', lead: 'T. Ramesh, M.Tech', text: '5 Mechanical Technocrats specializing in plant layout, equipment sizing, and structural integration.' },
      { name: 'Electrical & Instrumentation', lead: 'P. Srinivasa Rao, M.Tech', text: 'Transformers, high-current busbars, control panels, and automated furnace instrumentation.' },
      { name: 'Civil & Structural', lead: 'Dr. K. Srinivasa Rao, Ph.D (AU)', text: '4 Civil Technocrats for heavy furnace foundation, multi-story plant building, and steel structures.' },
      { name: 'Metallurgical Consultancy', lead: 'C.S.S.R. Varma', text: 'Smelting process optimization, raw material blend advice, and furnace performance tuning.' },
    ],
  },
  philosophy: [
    {
      label: 'OUR PHILOSOPHY',
      title: 'THINK FERRO',
      lead: 'Engineering Excellence. Relentless Innovation. Uncompromising Quality. This is what it means to Think Ferro.',
      heading: 'PRECISION IN EVERY DETAIL',
      paragraphs: [
        `At ${BRAND}, we believe that world-class industrial plants are built on a foundation of obsessive attention to detail. From the initial thermodynamic calculations to the final torque applied to a structural beam, our methodology leaves no room for error.`,
        'Think Ferro means approaching every complex metallurgical challenge as an opportunity to engineer a more efficient, robust, and scalable solution. Our legacy is built on the success of the high-performance furnaces and steel structures we construct.',
      ],
      points: ['End-to-End Execution (Concept to Commissioning)', 'In-house Heavy Manufacturing & Fabrication', 'Uncompromising Global Quality Standards'],
    },
    {
      label: 'FUTURE OF METALLURGY',
      title: 'THINK FUTURE',
      lead: 'Pioneering sustainable, intelligent, and hyper-efficient industrial plants for the next generation of Ferro Alloy production.',
      heading: 'ENGINEERING FOR TOMORROW',
      paragraphs: [
        `The industrial landscape is evolving rapidly. At ${BRAND}, our R&D focus is heavily geared towards minimizing the carbon footprint of Submerged Arc Furnaces while maximizing thermal efficiency.`,
        'By integrating automation, AI-driven process control, and sustainable waste-heat recovery systems, we are helping our clients future-proof their operations against tightening environmental regulations and rising energy costs.',
      ],
      points: [
        'Smart Furnaces — Real-time metallurgical process monitoring, AI-assisted process control, and predictive maintenance.',
        'Green Energy — Waste heat recovery systems, closed furnace gas scrubbing, and cutting-edge emission reduction technologies.',
      ],
    },
  ],
}

/* ============================= ENGINEERING ============================= */
export const ENGINEERING_PAGE = {
  eyebrow: 'MULTIDISCIPLINARY DOMAIN EXPERTISE',
  title: `${BRAND.toUpperCase()} ENGINEERING CAPABILITY`,
  intro: 'Advanced Submerged Arc Furnace (SAF) thermal modeling, 3D structural CAD engineering, heavy machinery fabrication, raw material batching systems, environmental de-dusting, and plant automation.',
  stats: [
    { value: '30+', label: 'SAF PLANTS ENGINEERED' },
    { value: '2.6 - 51 MVA', label: 'FURNACE CAPACITY RANGE' },
    { value: '100%', label: 'IS / ASTM / DIN COMPLIANT' },
    { value: '15,000+', label: 'CAD & SHOP DRAWINGS' },
  ],
  pillars: {
    label: 'CORE ENGINEERING PILLARS',
    title: 'MULTIDISCIPLINARY TECHNICAL CAPABILITIES',
    text: 'Integrated engineering disciplines working seamlessly to deliver high-availability, fuel-efficient Ferro Alloy production complexes.',
    items: [
      { n: '01', area: 'METALLURGICAL & THERMAL', title: 'Submerged Arc Furnace (SAF) Core Design', text: 'Calculations for hearth power density, electrode pitch circle diameter (PCD), transformer secondary voltage tap steps, bus tube reactance minimization, and refractory thermal gradient profiling.', tags: 'HC FeCr • HC SiMn • FeSi • Pig Iron', image: '/assets/office/office-cad-furnace.jpg', alt: 'R TECHH engineer modelling a submerged arc furnace in 3D' },
      // (the two office photos are kept apart, three site photos between them: asked
      // for, so Civil & Structural comes fifth)
      { n: '02', area: 'MECHANICAL FABRICATION', title: 'Precision Machinery & Heavy Equipment', text: 'Split & full electrode columns, forged copper-clad contact shoes, pressure rings, hydraulic slipping devices, 25mm furnace shell plate rolling calculations & CNC plasma cut nesting.', tags: 'ASTM A516 Gr 70 • CNC Plasma Cut', image: '/assets/ferro-alloy/plate-rolling-furnace-shell-hd.jpg', alt: 'Furnace shell plate rolling' },
      { n: '03', area: 'MATERIAL HANDLING', title: 'Automated Conveying & Batching Systems', text: 'Automated belt conveyor networks, tripper cars, load-cell weigh hoppers, day bins, skip hoists, controlled charge feeding pipes & furnace charging chutes.', tags: 'Auto-Batching • Load-Cell Precision', image: '/assets/sintering/sinter_conveyor_gallery.jpg', alt: 'Raw material conveyor gallery' },
      { n: '04', area: 'ENVIRONMENTAL & GAS CLEANING', title: 'Fume Extraction & Baghouse De-Dusting', text: 'High-efficiency off-gas hoods, pulse-jet baghouse filters, spark arrestors, cyclone dust separators, forced draft gas cooling ducting & industrial chimney stack engineering.', tags: 'Clean Air Emission < 30 mg/Nm³', image: '/assets/industry/dust-collector-hoppers-hd.jpg', alt: 'Environmental De-Dusting' },
      { n: '05', area: 'CIVIL & STRUCTURAL', title: 'Heavy Structural Steelwork & Foundations', text: 'Multi-tier furnace building framework, heavy crane gantry girders, transformer yard structures, dynamic vibration damping & RCC foundation engineering for heavy vibrating loads.', tags: 'IS 800 • IS 456 • STAAD.Pro FEA', image: '/assets/office/office-drawing-check.jpg', alt: 'R TECHH engineer checking a structural layout drawing' },
      { n: '06', area: 'UTILITIES & AUTOMATION', title: 'Demineralized Cooling & SCADA / PLC', text: 'Closed-loop DM water cooling for electrode contact shoes & transformer bus tubes, emergency gravity cooling tanks, HT/LT power distribution & SCADA auto-electrode regulation.', tags: 'PLC Auto-Regulating • SCADA Control', image: '/assets/ferro-alloy/saf-electrode-cooling-tubes-hd.jpg', alt: 'Electrode cooling water tubes' },
    ],
  },
  workflow: {
    label: 'RIGOROUS ENGINEERING PROCESS',
    title: 'OUR 4-STAGE TECHNICAL WORKFLOW',
    stages: [
      { n: 'STAGE 01', title: 'Thermal & Process Sizing', text: 'Mass and energy balance, specific power consumption targets, transformer MVA sizing, and secondary voltage tap calculations.' },
      { n: 'STAGE 02', title: '3D CAD & Clash Simulation', text: 'Complete 3D spatial plant modeling, piping layout clash detection, maintenance clearance verification, and structural FEA analysis.' },
      { n: 'STAGE 03', title: 'Fabrication & Shop Details', text: 'Issued For Construction (IFC) shop drawings, cut-nesting sheets for CNC cutting, bill of quantities (BOQ), and welding procedure specs (WPS).' },
      { n: 'STAGE 04', title: 'Field Supervision & PG Run', text: 'Site alignment supervision, ITP inspection sign-offs, cold trial loop testing, electrode baking, and hot performance guarantee (PG) testing.' },
    ],
  },
  drawing: { src: '/assets/real_rsa/saf_engineering_drawing.png', alt: 'SAF plant structural engineering drawing' },
  // real site photographs for the page header (captions as published in the gallery)
  heroShots: [
    { src: '/assets/ferro-alloy/saf-electrode-contact-clamps-hd.jpg', tag: 'CONTACT CLAMPS', title: 'SAF Roof Electrode Column & Copper Contact Clamps Assembly' },
    { src: '/assets/ferro-alloy/saf-furnace-plant-structure-hd.jpg', tag: 'SAF STRUCTURE', title: 'SAF Structural Tower & Ribbed Furnace Shell Installation' },
    { src: '/assets/ferro-alloy/saf-electrode-cooling-tubes-hd.jpg', tag: 'ELECTRODE PIPING', title: 'SAF Electrode Bus Tubes & Water Cooling Manifolds' },
    { src: '/assets/ferro-alloy/saf-transformer-substation-hd.jpg', tag: 'SUBSTATION YARD', title: 'Furnace Transformer Substation & High-Voltage Yard' },
    { src: '/assets/ferro-alloy/saf_electrode_slipping_device.jpg', tag: 'ELECTRODE SLIPPING', title: 'SAF Electrode Slipping Device & Hydraulic Clamping Rings' },
  ],
}

/* =============================== GALLERY =============================== */
const wa = (t) => `/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_${t}.jpeg`
export const GALLERY_PAGE = {
  eyebrow: 'VISUAL PORTFOLIO',
  title: 'Discover Our Engineering Excellence',
  intro: 'Explore our extensive visual portfolio — blending real on-site captures with precise engineering visuals across EPC contracts, fabrication, and heavy furnace installations.',
  filters: [
    { id: 'all', label: 'ALL' },
    { id: 'furnace', label: 'FURNACES' },
    { id: 'fabrication', label: 'FABRICATION' },
    { id: 'epc', label: 'EPC' },
    { id: 'plant', label: 'PLANTS' },
    { id: 'site', label: 'SITE PHOTOS' },
    { id: 'featured', label: 'FEATURED WORKS' },
  ],
  featuredTitle: 'Signature Highlights',
  featuredText: 'Explore our most prominent engineering achievements and site operations.',
  // header photo wall: real site and project photographs only
  heroWall: [
    [wa('9.32.19_AM'), '/assets/industry/saf-furnace-tapping-hd.jpg', '/assets/ferro-alloy/saf-transformer-substation-hd.jpg', wa('10.19.57_AM'), '/assets/sintering/sinter_box_battery_fans.jpg'],
    ['/assets/industry/fecr-smelting-plant-hd.jpg', wa('9.46.10_AM'), '/assets/ferro-alloy/saf-electrode-contact-clamps-hd.jpg', '/assets/industry/workshop_plate_rolling_cnc.jpg', '/assets/briquetting/high-pressure-roller-press-hd.jpg'],
    ['/assets/industry/simn-plant-hd.jpg', wa('10.20.00_AM'), '/assets/ferro-alloy/saf-furnace-plant-structure-hd.jpg', '/assets/industry/sinter-plant-crane-hd.jpg', '/assets/ferro-alloy/plate-rolling-furnace-shell-hd.jpg'],
  ],
  gridTitle: 'Our Work in Pictures',
  gridText: 'Pictures from our project sites, workshop, plants and design office.',
  video: {
    label: 'VIDEO SHOWCASE',
    title: 'Operations in Motion',
    src: '/assets/gallery_photos/rs_gallery/WhatsApp_Video_2026-08-14_at_9.32.21_AM.mp4',
  },
  // cats: every filter an item appears under. Captions are the source's own.
  // Each picture appears once: entries whose file was the very same picture as
  // another's (found by comparing the images) were removed, their categories kept on
  // the remaining entry — "Heavy Steel Fab Workshop" (= Heavy Crane Operations),
  // "Ferro Alloy Plant Layout" and "Infrastructure Dev" (= 4 x 22.50 MVA SiMn Plant),
  // "Project Works View 2" (= Dust Collector & Ducting), "Ferro Alloy Plant Aerial"
  // (= 5 x 9.0 MVA FeCr Plant) and "100 TPH Sinter Plant" (= Large-Scale EPC Works).
  items: [
    // signature highlights (featured)
    { src: wa('9.32.19_AM'), tag: 'REAL SITE PHOTO', title: 'Site Erection — Phase 1', text: 'On-site heavy structural erection.', cats: ['featured', 'site'] },
    { src: '/assets/industry/sinter-plant-crane-hd.jpg', tag: 'EPC', title: 'Large-Scale EPC Works', text: 'Turnkey infrastructure development in action.', cats: ['featured', 'epc', 'plant'] },
    // (photos checked against their names: where a photo showed something else it was
    // swapped for one that matches; the few from the web carry their credit in `text`)
    { src: wa('9.46.13_AM'), tag: 'REAL SITE PHOTO', title: 'Heavy Material Handling', text: 'Precision movement of heavy structural components.', cats: ['featured', 'site'] },
    { src: '/assets/gallery_photos/rs_gallery/WhatsApp_Image_2026-08-14_at_9.32.20_AM.png', tag: 'REAL SITE PHOTO', title: 'Site Operations Phase 2', cats: ['site'] },
    // R TECHH's own office (photos from the client, 2026-11) — only ones not used
    // anywhere else on the site, so no office photo repeats
    { src: '/assets/office/office-entrance.jpg', tag: 'HEAD OFFICE', title: 'R TECHH Prowess Head Office', text: 'The reception and entrance of our head office.', cats: ['office'] },
    // (three office photos were taken out of the Gallery: asked for, 2026-12-02 — "Our
    // Design Office" office-main-hall.jpg, "Design & Engineering Team" office-workspace.jpg
    // and "Engineering Workstations" office-workstations.jpg; the files are still in assets)
    // comprehensive portfolio grid
    { src: wa('10.19.57_AM'), tag: 'REAL SITE PHOTO', title: 'Engineering Detail', cats: ['site'] },
    // the user's own picture (2026-11-29) in place of the Wikimedia furnace-hall photo;
    // square, so it is kept on a narrow card (the cards go wide, narrow, narrow, wide: on
    // a wide card only a thin strip of it showed) and is framed low so the glowing
    // electrodes show
    { src: '/assets/gallery-web/arc-furnace-electrodes-glow-hd.jpg', tag: 'FURNACE', title: 'Arc Furnace Electrodes', text: 'Three electrodes glowing inside a submerged arc furnace.', cats: ['furnace'], focus: '50% 64%' },
    { src: '/assets/gallery-web/steel-plant-dusk-hd.jpg', tag: 'PLANT', title: 'Plant Night Operations', text: 'Photo: খাঁ শুভেন্দু, CC BY-SA 4.0, Wikimedia Commons.', cats: ['plant'] },
    { src: wa('10.19.59_AM'), tag: 'REAL SITE PHOTO', title: 'Project Works View 3', cats: ['site'] },
    { src: wa('10.20.00_AM'), tag: 'REAL SITE PHOTO', title: 'Project Works View 4', cats: ['site'] },
    // extended archive
    { src: '/assets/industry/steel-assembly-crane-hd.jpg', tag: 'EXTENDED ARCHIVE', title: 'Steel Assembly', cats: ['fabrication'] },
    { src: '/assets/site-team-drawing-wide-hd.jpg', tag: 'EXTENDED ARCHIVE', title: 'Site Engineering Team', cats: ['site'] },
    // (the client's HD version of this photo, 2026-11-25; the old epc_construction_site.png
    // is in backups/epc-plant-hall-old-2026-11-25)
    { src: '/assets/epc-plant-hall-hd.jpg', tag: 'EXTENDED ARCHIVE', title: 'Construction Overview', cats: ['epc'] },
    { src: '/assets/gallery_workshop_interior.jpg', tag: 'EXTENDED ARCHIVE', title: 'Fabrication Yard', cats: ['fabrication'] },
    // project photographs published on the home page and service pages
    { src: '/assets/industry/saf-furnace-tapping-hd.jpg', tag: 'SAF FURNACE CORE', title: 'Submerged Arc Furnace', text: 'Heavy electrode column, pressure rings & tapping floor execution.', cats: ['furnace'] },
    { src: '/assets/industry/fecr-smelting-plant-hd.jpg', tag: 'SMELTING COMPLEX', title: '5 x 9.0 MVA FeCr Plant', text: 'Complete plant design, detailed engineering, consultation and execution.', cats: ['plant', 'epc'] },
    { src: '/assets/industry/simn-plant-hd.jpg', tag: 'ATCHUTHAPURAM SITE', title: '4 x 22.50 MVA SiMn Plant', text: 'Design, engineering, equipment supply and complete site execution.', cats: ['plant', 'epc'] },
    { src: '/assets/industry/saf-structural-erection-hd.jpg', tag: 'SITE ERECTION PHASE', title: 'Heavy Crane Operations', text: '14MT Hydra cranes and heavy mobile crane erection of furnace building framework.', cats: ['site', 'fabrication'] },
    { src: '/assets/industry/furnace-building-crane-hd.jpg', tag: 'VISAKHAPATNAM WORKSHOP', title: 'Heavy Fabrication Bay', text: 'Equipped with 30x 400A & 15x 600A welding machines and overhead crane bays.', cats: ['fabrication', 'site'] },
    { src: '/assets/equipment/plate-rolling-12mm.jpg', tag: 'WORKSHOP MACHINERY', title: 'Heavy Plate Rolling', text: '12mm and 25mm plate rolling machines for heavy furnace shells & ducts. (Photo: Quantum Machinery, CC BY-SA 4.0, Wikimedia Commons.)', cats: ['fabrication'] },
    { src: '/assets/industry/dust-collector-hoppers-hd.jpg', tag: 'ENVIRONMENTAL SYSTEMS', title: 'Dust Collector & Ducting', text: 'Heavy gas cleaning, baghouses, cyclone separators & chimney stacks.', cats: ['plant', 'site'] },
    { src: '/assets/ferro-alloy/plate-rolling-furnace-shell-hd.jpg', tag: 'PLATE ROLLING', title: '3-Roll Hydraulic Plate Bending & Shell Forming', cats: ['fabrication', 'furnace'] },
    { src: '/assets/ferro-alloy/saf-electrode-cooling-tubes-hd.jpg', tag: 'ELECTRODE PIPING', title: 'SAF Electrode Bus Tubes & Water Cooling Manifolds', cats: ['furnace'] },
    { src: '/assets/ferro-alloy/saf-furnace-plant-structure-hd.jpg', tag: 'SAF STRUCTURE', title: 'SAF Structural Tower & Ribbed Furnace Shell Installation', cats: ['furnace', 'plant'] },
    { src: '/assets/ferro-alloy/saf-transformer-substation-hd.jpg', tag: 'SUBSTATION YARD', title: 'Furnace Transformer Substation & High-Voltage Yard', cats: ['plant', 'site'] },
    { src: '/assets/ferro-alloy/saf_electrode_slipping_device.jpg', tag: 'ELECTRODE SLIPPING', title: 'SAF Electrode Slipping Device & Hydraulic Clamping Rings', cats: ['furnace'] },
    { src: '/assets/ferro-alloy/saf-electrode-contact-clamps-hd.jpg', tag: 'CONTACT CLAMPS', title: 'SAF Roof Electrode Column & Copper Contact Clamps Assembly', cats: ['furnace'] },
    { src: '/assets/briquetting/briquetting-plant-structure-hd.jpg', tag: 'BRIQUETTING', title: 'Briquetting Plant Tower & Dedusting Stack', cats: ['plant'] },
    { src: '/assets/briquetting/high-pressure-roller-press-hd.jpg', tag: 'BRIQUETTING', title: 'Hydraulic Double Roller Briquetting Press', cats: ['plant', 'fabrication'] },
    { src: '/assets/sintering/sinter_box_battery_fans.jpg', tag: 'SINTERING', title: 'Modular Pan Sintering Battery & Centrifugal Exhaust Fans', cats: ['plant'] },
    { src: '/assets/sintering/sinter_strand_plant_bay.jpg', tag: 'SINTERING', title: 'Sinter Strand Machine Bay & Discharge Pallet Structure', cats: ['plant'] },
    { src: '/assets/metal-recovery/metal_recovery_jig_fabrication.jpg', tag: 'METAL RECOVERY', title: 'Metal Recovery Jig Fabrication', cats: ['fabrication', 'plant'] },
    // the client's HD photo of a finished jig (2026-11-26), asked to be in the gallery
    { src: '/assets/metal-recovery/jig-machine-hd.jpg', tag: 'METAL RECOVERY', title: 'Metal Recovery Jig', text: 'A finished jig separator, ready for dispatch from our workshop.', cats: ['fabrication', 'plant'] },
    { src: '/assets/gallery-web/storage-silos-hd.jpg', tag: 'PLANT', title: 'Material Storage Silos', text: 'Photo: Jack Gilligan, CC BY-SA 2.0, Wikimedia Commons.', cats: ['plant'] },
  ],
}

/* =============================== CONTACT =============================== */
export const CONTACT_PAGE = {
  eyebrow: 'GET IN TOUCH',
  title: "LET'S DISCUSS YOUR NEXT PROJECT",
  intro: `Connect with ${BRAND} for Ferro Alloy plant design, engineering, equipment supply, construction, installation, commissioning, furnace upgradation and project execution requirements.`,
  cards: [
    { label: 'HEADQUARTERS', title: 'Visakhapatnam, AP', text: '#Door No. 47-9-19, Flat No. 302, Second Floor, Sai Grace, Dwarakanagar 3rd Lane, Visakhapatnam – 530016, AP, India', action: 'GET DIRECTIONS', href: 'https://www.google.com/maps/dir/?api=1&destination=17.7286,83.3086' },
    { label: 'WHATSAPP & PHONE SUPPORT', title: 'Chat with Us Direct', lines: ['+91 9000144777', '+91 9963834039'], action: 'OPEN WHATSAPP CHAT', href: 'https://wa.me/919000144777' },
    { label: 'EMAIL ENQUIRIES', title: 'Official Mailbox', lines: ['rsassociateseng@gmail.com'], action: 'SEND EMAIL', href: 'mailto:rsassociateseng@gmail.com' },
  ],
  form: {
    label: 'PROJECT ENQUIRY',
    title: 'DISCUSS YOUR PROJECT',
    text: 'Provide details regarding your proposed Ferro Alloy furnace capacity, required engineering scope, or equipment supply needs.',
    note: 'From furnace design and engineering consultancy to equipment supply, EPC, commissioning and plant upgradation, our team can support your project from concept to commissioning.',
    noteTag: 'ENGINEERING • DESIGN • COMMISSIONING',
    projectTypes: ['Furnace Project', 'Plant Design', 'Engineering Consultancy', 'Equipment Supply', 'EPC', 'Furnace Upgradation', 'Commissioning', 'Troubleshooting'],
    submit: 'SUBMIT PROJECT ENQUIRY',
    email: 'rsassociateseng@gmail.com',
  },
  map: {
    label: 'LIVE CORPORATE LOCATION',
    title: `${BRAND} • Visakhapatnam Corporate Office`,
    address: 'Flat No. 302, Sai Grace, 3rd Lane, Dwarakanagar, Visakhapatnam – 530016, Andhra Pradesh',
    coords: '17.7286° N, 83.3086° E',
    embed: 'https://maps.google.com/maps?q=17.7286,83.3086&z=16&output=embed',
    link: 'https://www.google.com/maps/search/?api=1&query=17.7286,83.3086',
  },
}
