import type { Translations } from './vi';

const en: Translations = {
  nav: {
    story: 'Our Story',
    services: 'Services',
    projects: 'Projects',
    library: 'Library',
    contact: 'Contact',
    backToTop: 'Back to top',
  },
  loading: {
    text: 'Loading space...',
  },
  contact: {
    close: 'Close',
    phone: 'Phone',
    quote: '"Every project is a story. Let\'s write your architectural story together."',
    headlineTop: "Let's",
    headlineBottom: 'Talk.',
  },
  mobile: {
    introFallback: 'Hiên is a small architecture studio. We work with people and the local climate to create calm, honest places to live.',
    architect: 'M.Arch. Tran Thai Bao',
    viewProjects: 'View projects',
    scroll: 'Scroll',
    portfolioBy: 'Portfolio by',
    basedIn: 'Based in',
    noProjects: 'No projects yet.',
    noImage: 'No image',
    viewProcess: 'View our process',
    viewProducts: 'View products',
    rights: 'All rights reserved.',
  },
  contactForm: {
    title: 'Send a message',
    name: 'Full name',
    namePlaceholder: 'John Doe',
    email: 'Email',
    emailPlaceholder: 'email@example.com',
    message: 'Message',
    messagePlaceholder: 'Describe your requirements or questions...',
    send: 'Send message',
    sending: 'Sending...',
    success: 'Message sent successfully! We will respond as soon as possible.',
    error: 'Something went wrong. Please try again or contact us by phone.',
    rateLimited: 'Too many attempts. Please wait a few minutes or contact us by phone.',
    emailInstead: 'Open your email app with this message',
  },
  scene: {
    loadingData: 'Loading data...',
  },
  about: {
    title: 'I am Tran Thai Bao, an architect passionate about local identity. I design humble homes that adapt to nature and the homeowner\'s love for life.',
    text: 'Throughout my career, I seek beauty in the simplicity of wood, concrete, pebbles, and the verandas that welcome sunlight and shelter from rain. Working with skilled local craftsmen, we build peaceful homes where people find connection with nature, with themselves, and with their families.',
  },
  shop: {
    pageTitle: 'Revit Library — Hiên Archi Studio',
    pageDesc: 'Buy and download high-quality Revit Family and Revit Templates from Hiên Archi Studio.',
    heroTitle: 'Revit',
    heroHighlight: 'Library',
    heroSubtitle: 'High-quality Revit Family & Templates, meticulously designed by Hiên studio architects',
    backHome: '← Home',
    activeLabel: 'Revit Library',
    filterAll: 'All',
    filterFamily: 'Revit Family',
    filterTemplate: 'Revit Template',
    productCount: (n: number) => `${n} product${n !== 1 ? 's' : ''}`,
    free: 'Free',
    buy: 'Buy now',
    download: 'Download',
    downloadFree: '📥 Download free',
    buyNow: '🛒 Buy now',
    comingSoon: 'Coming soon',
    featured: '★ Featured',
    emptyTitle: 'No products yet',
    emptyText: 'Products are being updated, please check back later!',
    previewImages: 'Preview images',
    fileFormat: 'Format',
    compatibility: 'Compatibility',
    loadError: 'Could not load products',
    loadErrorText: 'Please try again in a few minutes.',
    retry: 'Try again',
    backHomeFooter: '← Back to home',
    footerCopy: (year: number) => `© ${year} Hiên Archi Studio. Crafted with ❤️`,
  },
  seo: {
    siteTitle: 'Hiên Archi Studio',
    siteDesc: 'Architecture and interior design studio, creating simple and sincere living spaces.',
  },
  projectsPage: {
    title: 'Our Projects',
    subtitle: 'Where peaceful homes and rustic, sincere living spaces are crafted.',
    searchPlaceholder: 'Search projects...',
    noProjects: 'No projects yet.',
    noMatch: 'No matching projects found.',
    clearSearch: 'Clear search',
  },
  projectDetail: {
    generalInfo: 'General Information',
    story: 'Project Story',
    video: 'Project Video',
    noImage: 'No images available',
    viewDetail: 'View details',
    zoomIn: 'Zoom in',
    gallery: 'Photo Gallery',
    detailHeader: 'Project Details',
    viewInProjects: 'View in project list ↗',
    copyLink: 'Copy project link',
    linkCopied: 'Link copied',
    copyMediaLink: 'Copy photo/PDF link',
    mediaLinkCopied: 'Photo/PDF link copied',
    modelOf: '3D model of',
    modelUnavailable: 'The 3D model could not load. Please view the project photos.',
    loadingModel: 'Loading 3D model...',
    rotateModel: 'Drag to rotate · Ctrl + scroll to zoom',
    rotateModelMobile: 'Drag to rotate · pinch to zoom',
    modelTitle: '3D model',
    viewModel: 'View 3D model',
    viewPhotos: 'View photos',
    previousImage: 'Previous image',
    nextImage: 'Next image',
  },
  servicesPage: {
    title: 'Architectural & Interior Design Process',
    stackTitle: 'Design process',
    subtitle: 'A professional step-by-step roadmap to bring your living space to life.',
    step: 'Phase',
    duration: 'Duration',
    deliverable: 'Key Deliverables',
    ctaTitle: 'Ready to bring your dream home to life?',
    ctaDesc: 'Let us start writing your unique architectural story together.',
    ctaButton: 'Contact Us Now',
    exploreProjects: 'Explore Realized Projects',
    scrollHint: 'Scroll or hover each layer to explore the phases',
    swipeHint: 'Swipe left or right to explore the phases',
    prevStep: 'Previous phase',
    nextStep: 'Next phase',
    steps: [
      {
        id: '01',
        title: 'Reception & Site Survey',
        summary: 'We begin by listening to your needs, surveying the site and reviewing the project budget.',
        duration: '1 - 3 days',
        details: [
          { label: 'Discussion', text: 'Meet in person or online to listen to your needs, preferences, and analyze the investment budget.' },
          { label: 'Site Survey', text: 'Measure current conditions, check elevation, sun & wind direction, and document site/building photos.' }
        ],
        deliverable: 'Requirements brief and site condition assessment document.'
      },
      {
        id: '02',
        title: 'Concept Design',
        summary: 'We turn early ideas into a 2D layout and a moodboard for the architectural direction.',
        duration: '5 - 7 days',
        details: [
          { label: 'Layout 2D', text: 'Design space division, circulation, and furniture arrangement options.' },
          { label: 'Moodboard', text: 'Suggest design style, materials, and main color palette through visual references.' }
        ],
        deliverable: 'Functional layout drawings + Style Moodboard.'
      },
      {
        id: '03',
        title: 'Design Contract Signing',
        summary: 'We agree on the initial design, scope and fee, then sign the design contract.',
        duration: '3 - 5 days',
        details: [
          { label: 'Agreement', text: 'Both parties finalize the preliminary layout and sign the official design contract.' },
          { label: 'Advance Payment', text: 'Client makes the 1st design fee payment according to contract terms.' }
        ],
        deliverable: 'Signed official architectural/interior design contract & detailed timeline.'
      },
      {
        id: '04',
        title: 'Detailed 3D Rendering',
        summary: 'We visualize the spaces in 3D with realistic light, colors and materials.',
        duration: '10 - 15 days',
        details: [
          { label: 'Visualization', text: 'Create realistic 3D perspectives with accurate lighting, colors, and materials.' },
          { label: 'Refinement', text: 'Discuss and adjust details based on client feedback (within contract limits).' }
        ],
        deliverable: 'High-quality 3D render set covering all angles of the project.'
      },
      {
        id: '05',
        title: 'Technical Construction Drawings',
        summary: 'We develop the technical details, material choices and construction drawing package.',
        duration: '10 - 12 days',
        details: [
          { label: 'Detailing', text: 'Develop detailed construction drawings (Architecture, Structure, MEP, Interior details, Ceiling - Wall - Floor).' }
        ],
        deliverable: 'Comprehensive construction technical drawings (hard copy and PDF) for precise building.'
      },
      {
        id: '06',
        title: 'Handover & Author Supervision',
        summary: 'We hand over the drawings and check key construction stages against the design.',
        duration: 'Throughout construction',
        details: [
          { label: 'Handover', text: 'Finalize design contract, hand over full stamped drawings and digital files.' },
          { label: 'Supervision', text: 'Architect inspects key construction milestones (concrete pouring, rough-in acceptance, material selection) to ensure adherence to design.' }
        ],
        deliverable: 'Final handover package & on-site author supervision during key milestones.'
      }
    ]
  },
};

export default en;
