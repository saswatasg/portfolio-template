/**
 * experience.js: the /experience page.
 * DEMO DATA: the person, companies and numbers are fictional.
 *
 * `icon` names map to src/lib/icons.jsx. `caseStudies` lists case-study slugs from caseStudies.js.
 */

export const experiencePage = {
  eyebrow: 'Career',
  title: 'Professional Background',
  subtitle: 'From AI-assisted onboarding to D2C checkout optimisation: the roles and results that shaped my product journey.',
};

/** The compact "Story So Far" timeline at the top of the page. */
export const timeline = [
  { year: '2025', title: 'Product Manager, AI', company: 'Acme Analytics', desc: 'Leading AI feature discovery and go-to-market.' },
  { year: '2024', title: 'Product Manager, B2B SaaS', company: 'Initech Cloud', desc: 'Diagnosed a 12:1 adoption gap. Built the notification system from scratch.' },
  { year: '2021–23', title: 'Product Manager (Growth)', company: 'Globex Home', desc: 'Cut checkout abandonment 27%. Drove +88% lead submissions. 60+ rollouts.' },
  { year: '2020', title: 'Product Intern', company: 'Umbrella Labs', desc: 'Lifted trial activation 18%. Shipped a self-serve onboarding checklist.' },
  { year: '2019–21', title: 'MBA: Marketing & Analytics', company: 'Example Business School', desc: 'Product foundations and strategic thinking.' },
  { year: '2015–19', title: 'B.Sc.: Computer Science', company: 'State University of Example', desc: 'Systems thinking and engineering problem-solving.' },
];

export const roles = [
  {
    title: 'Product Manager',
    company: 'Acme Analytics',
    period: 'Jan 2025 – Present',
    type: 'Full-time',
    context: 'Leading discovery and solution design for AI features in a B2B analytics platform, working with a 5-engineer pod from discovery through launch.',
    tags: ['AI Features', 'Product Discovery', 'Solution Design', 'B2B SaaS', 'Market Research'],
    achievements: [
      { icon: 'dollar', text: 'Sourced $120K+ in pipeline across 12+ clients through three channels: a webinar engine, data-driven outreach and discovery sprints.', metric: '$120K+ / 12+' },
      { icon: 'target', text: 'Rebuilt the webinar funnel (landing page, email sequence and follow-up), growing registrations to 350 sign-ups a month.', metric: '+44%' },
      { icon: 'dollar', text: 'Moved outreach from manual prospecting to scored, capacity-planned outbound for 2 SDRs, cutting cost-to-book by 30%.', metric: '−30%' },
      { icon: 'check', text: 'Designed an adoption guardrail framework that lifted native-feature usage from 45% to 90% for targeted workflows.', metric: '45% → 90%' },
      { icon: 'search', text: 'Synthesised a 300-response customer survey into a prioritised list of AI opportunities.', metric: '300 responses' },
      { icon: 'map', text: 'Ran discovery with 18+ prospective customers across 8 industries and identified the top 3 AI use cases.', metric: '18+' },
      { icon: 'brain', text: 'Built market intelligence on AI tooling, competitor positioning and industry automation trends.' },
    ],
    caseStudies: ['lead-scoring'],
  },
  {
    title: 'Product Manager',
    company: 'Initech Cloud',
    period: 'Jan 2024 – Dec 2024',
    type: 'Full-time',
    context: 'Led analytics and feature adoption for a reporting product used by small businesses.',
    tags: ['B2B SaaS', 'Analytics', 'Notifications', 'Reporting'],
    achievements: [
      { icon: 'search', text: 'Found a 12:1 gap between data exports and in-app report views, and built the executive case that put reporting on the roadmap.', metric: '12:1 ratio' },
      { icon: 'file', text: 'Found a similar 9:1 gap between spreadsheets and dashboards and fed it into leadership reporting.', metric: '9:1' },
      { icon: 'bar-chart', text: 'Automated a weekly leadership report, replacing manual data pulls with a scheduled pipeline.' },
      { icon: 'bell', text: 'Redesigned notifications for every plan tier, covering renewals, transactional states and conflict rules.' },
    ],
    caseStudies: ['reporting-adoption-gap', 'notification-system'],
  },
  {
    title: 'Product Manager (Growth)',
    company: 'Globex Home',
    period: 'Jun 2021 – Dec 2023',
    type: 'Full-time',
    context: 'Owned the growth roadmap for a D2C furniture brand, from UX optimisation to revenue-driving features.',
    tags: ['D2C', 'E-Commerce', 'UX', 'Analytics', 'A/B Testing'],
    achievements: [
      { icon: 'trend', text: 'Redesigned landing flows; bounce rate fell from 44% to 35%.', metric: '−20%' },
      { icon: 'target', text: 'Lifted lead submission rate from 2.4% to 4.5% through form UX and CTA changes.', metric: '+88%' },
      { icon: 'dollar', text: 'Cut checkout abandonment from 71% to 52%.', metric: '−27%' },
      { icon: 'zap', text: 'Launched an assisted-selling chat flow; close rate reached 64%.', metric: '64%' },
      { icon: 'settings', text: 'Shipped product configurators for 90 SKUs; add-to-cart rate up 15%.', metric: '+$28K' },
      { icon: 'users', text: 'Led 60+ product rollouts with design, engineering and sales.', metric: '60+' },
    ],
    caseStudies: ['checkout-redesign', 'lead-form'],
  },
  {
    title: 'Product Intern',
    company: 'Umbrella Labs',
    period: 'May – Aug 2020',
    type: 'Internship',
    context: 'Worked on activation for a self-serve SaaS trial.',
    tags: ['Onboarding', 'Activation', 'User Research'],
    achievements: [
      { icon: 'trend', text: 'Shipped an onboarding checklist that lifted trial activation by 18%.', metric: '+18%' },
      { icon: 'award', text: 'Ran 12 user interviews and presented findings to the product leadership team.' },
    ],
  },
];

/** Shown under an "Earlier Experience" divider. Leave empty to hide the section. */
export const earlierRoles = [
  {
    title: 'Freelance Web Developer',
    company: 'Self-Employed',
    period: '2017 – 2019',
    type: 'Freelance',
    context: 'Built and maintained websites for local businesses during university.',
    tags: ['Web Development', 'Client Work'],
    achievements: [
      { icon: 'check', text: 'Delivered 20+ small-business websites', metric: '20+' },
    ],
  },
];
