/**
 * projects.js: the "Product Work" and "External & Open Source" tabs on /work.
 * DEMO DATA: the companies, products and numbers are fictional.
 */

/**
 * Companies used to filter product work. `badge` is a colour name from BADGE in src/lib/theme.js.
 * The order here is the order of the filter buttons.
 */
export const companies = [
  { id: 'acme', name: 'Acme Analytics', badge: 'ink' },
  { id: 'initech', name: 'Initech Cloud', badge: 'lemon' },
  { id: 'globex', name: 'Globex Home', badge: 'sky' },
  { id: 'freelance', name: 'Freelance', badge: 'coral' },
];

/**
 * Shipped highlights: shorter than a case study.
 * `company` is an id from `companies`; `caseStudy` (optional) links to /case-studies/<slug>.
 */
export const productWork = [
  {
    company: 'acme',
    title: 'Webinar Funnel Rebuild',
    result: '+44% registrations',
    description: 'Rebuilt the landing page, reminder sequence and post-event follow-up for the monthly product webinar. Registrations grew to 350 a month.',
    tags: ['Lifecycle', 'Landing Pages', 'Email'],
  },
  {
    company: 'acme',
    title: 'AI Adoption Guardrails',
    result: '45% → 90% native usage',
    description: 'A framework of in-product checks and nudges that steered teams to the supported AI workflows instead of manual workarounds.',
    tags: ['AI Features', 'Adoption', 'Onboarding'],
  },
  {
    company: 'initech',
    title: 'Automated Leadership Report',
    result: '6 hrs/week saved',
    description: 'Replaced a manual spreadsheet pull with a scheduled pipeline and a single dashboard the leadership team reads every Monday.',
    tags: ['Analytics', 'Automation', 'Dashboards'],
  },
  {
    company: 'initech',
    title: 'Plan-Tier Usage Limits',
    result: '+12% upgrades',
    description: 'Clear, in-context limit messaging for each plan tier, replacing hard errors with an upgrade path.',
    tags: ['Pricing', 'Monetisation', 'UX'],
  },
  {
    company: 'globex',
    title: 'Assisted-Selling Chat',
    result: '64% close rate',
    description: 'A guided chat flow that routes high-intent shoppers to a product specialist, with context from the pages they viewed.',
    tags: ['Conversational', 'Sales', 'CRO'],
  },
  {
    company: 'globex',
    title: 'Product Configurators',
    result: '+15% add-to-cart',
    description: 'Fabric, size and finish configurators for 90 SKUs, with live price updates and saved configurations.',
    tags: ['E-Commerce', 'UX', 'Merchandising'],
  },
  {
    company: 'globex',
    title: 'Landing Flow Redesign',
    result: '44% → 35% bounce',
    description: 'Reworked campaign landing pages around a single primary action, with faster load times on mobile.',
    tags: ['Landing Pages', 'Performance', 'A/B Testing'],
  },
  {
    company: 'freelance',
    title: 'Small-Business Websites',
    result: '20+ sites shipped',
    description: 'Designed and built websites for local businesses: restaurants, clinics and a bike shop.',
    tags: ['Web Development', 'Client Work'],
  },
];

/**
 * Things you built yourself. `id` can be used as a blog post's `anchorProject`.
 * `status` is free text; `statusTone` is a BADGE colour name.
 * `links` are shown as buttons; `code` (optional) adds a "Code" button and a SoftwareApplication schema entry.
 */
export const openSourceProjects = [
  {
    id: 'metric-tree-kit',
    name: 'Metric Tree Kit',
    tagline: 'Map a north-star metric to the levers under it',
    description: 'A small web app for drawing metric trees, with formulas between nodes so you can see what a 5% lift in one lever does to the top line.',
    status: 'Live',
    statusTone: 'mint',
    tags: ['React', 'Product Analytics', 'Open Source'],
    links: [{ label: 'Demo', href: 'https://example.com/metric-tree', external: true }],
    code: 'https://github.com/your-handle/metric-tree-kit',
  },
  {
    id: 'interview-synth',
    name: 'Interview Synth',
    tagline: 'Tag and cluster customer interview notes',
    description: 'A command-line tool that turns raw interview notes into tagged quotes and theme clusters you can paste into a discovery doc.',
    status: 'Beta',
    statusTone: 'lemon',
    tags: ['Python', 'User Research', 'CLI'],
    links: [],
    code: 'https://github.com/your-handle/interview-synth',
  },
  {
    id: 'prd-starter',
    name: 'PRD Starter',
    tagline: 'A one-page PRD template that people actually read',
    description: 'A template and checklist for writing short, decision-focused product requirement docs.',
    status: 'Template',
    statusTone: 'white',
    tags: ['Writing', 'Templates'],
    links: [{ label: 'Read it', href: 'https://example.com/prd-starter', external: true }],
    code: null,
  },
];
