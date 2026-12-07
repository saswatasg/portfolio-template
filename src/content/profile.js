/**
 * profile.js: who you are, as shown on Home and About.
 * DEMO DATA: the person, companies and numbers are fictional.
 *
 * Colour names (theme, tone, shadow) map to src/lib/theme.js.
 * Icon names map to src/lib/icons.jsx.
 */

// ── Home ─────────────────────────────────────────────────────────────────

/** Dismissible strip above the hero (toggle with features.statusBanner in site.config.js). */
export const statusBanner = 'Currently: Product Manager at Acme Analytics · Building AI-assisted onboarding';

export const hero = {
  // Square image in public/. Replace with your own photo (≈ 400×400).
  portrait: '/assets/portrait.svg',
  portraitAlt: 'Portrait placeholder',
  badges: ['Product Manager', 'AI & Growth'],
  headline: "I find the problem nobody's measuring, then ship the fix that moves the number that matters.",
  intro: [
    'Cut checkout abandonment 71% → 52% at Globex Home. Rebuilt usage analytics at Initech Cloud. Now shipping AI-assisted onboarding at Acme Analytics.',
    'B.Sc. Computer Science + MBA.',
  ],
  tags: ['B2B SaaS', 'D2C', 'E-Commerce', 'AI Products', 'Product Discovery', 'Analytics'],
  primaryCta: "Let's talk",
  secondaryCta: { label: 'See the work', to: '/work' },
};

/**
 * Rotating proof cards beside the hero.
 * layout 'metric': one big number + a 3-up breakdown + a 2×2 stat grid.
 * layout 'grid':   a short note + a 2×2 tile grid + chips.
 */
export const heroSlides = [
  {
    id: 'globex',
    title: 'Revenue Impact',
    company: 'Globex Home',
    theme: 'mint',
    layout: 'metric',
    headline: { value: '$410K', label: 'monthly revenue impact' },
    breakdown: [
      { value: '52%', label: 'Checkout', tone: 'coral' },
      { value: '$96K', label: 'Pricing', tone: 'lemon' },
      { value: '$71K', label: 'CRM', tone: 'purple' },
    ],
    stats: [
      { value: '60+', label: 'Products shipped' },
      { value: '71%→52%', label: 'Cart abandonment' },
      { value: '+88%', label: 'Lead submissions' },
      { value: '64%', label: 'Assisted close rate' },
    ],
  },
  {
    id: 'initech',
    title: 'Adoption Impact',
    company: 'Initech Cloud',
    theme: 'sky',
    layout: 'grid',
    note: 'Found users exporting data instead of using the built-in reports',
    grid: [
      { value: '12:1', label: 'Export vs. in-app', tone: 'indigo' },
      { value: '9:1', label: 'Sheet vs. dashboard', tone: 'coral' },
      { value: '−41%', label: 'Support tickets', tone: 'lemon' },
      { value: '+120%', label: 'Report usage', tone: 'mint' },
    ],
    chips: [
      { label: '30K+ SMB users' },
      { label: '20+ Triggers' },
      { label: '4 Regions' },
      { label: 'Exec Dashboards', muted: true },
    ],
  },
  {
    id: 'acme',
    title: 'Revenue & Scale',
    company: 'Acme Analytics',
    theme: 'blush',
    layout: 'metric',
    headline: { value: '$120K+', label: 'pipeline sourced' },
    breakdown: [
      { value: '12+', label: 'Clients', tone: 'blush' },
      { value: '350', label: 'Sign-ups/mo', tone: 'lemon' },
      { value: '−30%', label: 'Cost-to-book', tone: 'mint' },
    ],
    stats: [
      { value: '18+', label: 'Discovery interviews' },
      { value: '81%', label: 'Scoring accuracy' },
      { value: '<10 min', label: 'Hot-lead response' },
      { value: '70+', label: 'Priority threshold' },
    ],
  },
];

/** Scrolling tag strip under the hero. */
export const marqueeTags = [
  'B2B SaaS', 'Product Discovery', 'GA4 Analytics', 'A/B Testing',
  'AI Agents', 'UX Research', 'D2C Commerce', 'Growth',
];

/** "How I Work" section on Home. */
export const howIWork = {
  eyebrow: 'How I Work',
  title: 'Product Management,',
  titleMuted: 'End to End',
  subtitle: 'From discovery to delivery: I own the full product lifecycle and measure everything by impact.',
  cta: { label: 'View my experience', to: '/experience' },
  skills: [
    {
      icon: 'search',
      title: 'Product Discovery',
      description: 'I run discovery end to end: mapping user workflows, diagnosing bottlenecks and finding the highest-impact opportunities before writing a single spec.',
    },
    {
      icon: 'git-pr',
      title: 'Shipping & Execution',
      description: "From onboarding flows to checkout redesigns, I've shipped 60+ product changes across B2B SaaS and D2C, each with a measurable before and after.",
    },
    {
      icon: 'analytics',
      title: 'Data & Analytics',
      description: 'GA4, GTM, Looker Studio and custom event tracking. I set up the measurement first, then let the data guide every product decision.',
    },
    {
      icon: 'users',
      title: 'Cross-Functional Leadership',
      description: 'I bridge design, engineering and business, turning user needs into buildable specs and keeping every stakeholder aligned on what matters.',
    },
  ],
};

// ── About ────────────────────────────────────────────────────────────────

export const about = {
  eyebrow: 'About Me',
  title: 'Product Manager. Shipping outcomes, not features.',
  subtitle: 'B.Sc. Computer Science + MBA. Product Manager across B2B SaaS, D2C e-commerce and AI.',
  quickFacts: [
    { icon: 'briefcase', value: '4+', label: 'Years in Product' },
    { icon: 'award', value: '60+', label: 'Product Changes Shipped' },
    { icon: 'graduation', value: 'B.Sc. + MBA', label: 'Engineering & Management' },
    { icon: 'pin', value: 'Lisbon', label: 'Based in Portugal' },
  ],
  storyLead: "I don't just ship features. I ship outcomes that move metrics.",
  story: [
    'I started out writing code and kept asking why people used some features and ignored others. That question took me to business school, where I realised I cared less about building things and more about understanding what makes a product click for the person using it.',
    'Two years at Globex Home, a D2C furniture brand: sofas to dining sets, real money, real hesitation. I rebuilt the buying journey around what clicks and scrolls were actually saying.',
    'At Initech Cloud I joined a reporting product and found something nobody had flagged: users exporting everything to spreadsheets instead of using it. I traced it through the data, took it to leadership and watched it become a company-wide initiative.',
    'Now at Acme Analytics, I’m building how teams discover and adopt AI features, from first conversation to production.',
  ],
  // Chips under the story that open a case-study preview popup (slugs from caseStudies.js).
  storyLinks: [
    { label: 'Checkout optimisation', slug: 'checkout-redesign', theme: 'blush' },
    { label: 'Adoption gap diagnosis', slug: 'reporting-adoption-gap', theme: 'sky' },
    { label: 'AI lead scoring', slug: 'lead-scoring', theme: 'lemon' },
  ],
  beyondWork: 'I cook, take film photos, watch movies far too analytically and mentor a handful of early-career PMs.',
  education: [
    {
      school: 'Example Business School',
      degree: 'MBA: Marketing & Analytics',
      period: '2019 – 2021',
      badge: 'Dean’s List',
      theme: 'lemon',
    },
    {
      school: 'State University of Example',
      degree: 'B.Sc.: Computer Science',
      period: '2015 – 2019',
      note: 'Foundation in systems thinking and engineering problem-solving',
      theme: 'blush',
    },
  ],
  achievements: [
    { icon: 'award', text: 'National Case Competition: Finalist' },
    { icon: 'award', text: 'University Hackathon: First Place' },
  ],
  certifications: [
    { icon: 'code', text: 'Applied AI for Product Managers' },
    { icon: 'pen', text: 'Google Analytics Certification' },
    { icon: 'heart', text: 'Certified Scrum Product Owner' },
  ],
  skills: [
    'Product Discovery', 'Shipping & Execution', 'Data & Analytics', 'GA4', 'GTM',
    'Looker Studio', 'Microsoft Clarity', 'A/B Testing', 'Cross-functional Leadership',
    'AI Product Design', 'B2B GTM', 'D2C E-commerce', 'CRO', 'Growth Strategy',
    'Sales Ops', 'Pricing & Revenue Modelling', 'User Research', 'Roadmapping',
  ],
};
