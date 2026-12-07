/**
 * roadmap.js: the optional /roadmap page (toggle with features.roadmap in site.config.js).
 * DEMO DATA.
 */
export const roadmap = {
  title: 'Now / Next / Later',
  subtitle: 'Shipping cadence, not promises.',
  updated: '1 Dec 2026',
  columns: [
    { title: 'Now', icon: 'target', tone: 'mint', items: ['Two new case studies', 'Newsletter launch', 'Portfolio accessibility pass'] },
    { title: 'Next', icon: 'clock', tone: 'lemon', items: ['Video walkthroughs of case studies', 'Metric Tree Kit v2', 'Speaking: product analytics meetup'] },
    { title: 'Later', icon: 'rocket', tone: 'blush', items: ['Public changelog', 'Discovery playbook PDF', 'Mentoring cohort'] },
  ],
  changelog: {
    text: '1 Dec 2026: Added the lead-scoring case study and two blog posts.',
    link: { label: 'See case study →', to: '/case-studies/lead-scoring' },
  },
};

/**
 * The checkout ROI calculator. Defaults are illustrative; `liftPercent` is the
 * relative abandonment reduction applied to the visitor's numbers.
 */
export const roiCalculator = {
  title: 'ROI Calculator: checkout fix',
  subtitle: 'Based on the checkout redesign case study (−27% abandonment). Enter your numbers.',
  currency: 'USD',
  locale: 'en-US',
  defaults: { sessions: 50000, aov: 120, abandonment: 70 },
  liftPercent: 27,
  footnote: 'Illustrative only. Your result scales with sessions × average order value.',
};
