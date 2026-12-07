/**
 * caseStudies.js: every case study, as a card (Work page, popups) and a full page
 * at /case-studies/<slug>. Add an object to the array and the route, sitemap,
 * prerender and RSS entries are generated for you.
 *
 * DEMO DATA: the companies, people and numbers are fictional.
 *
 * Card fields
 *   slug, navLabel (short name for prev/next links), company, category, title,
 *   description, stats[4], tags[], featured?,
 *   theme ('ink' | 'blush' | 'lemon' | 'sky' | 'mint' | 'white'), shadow ('ink' | 'coral' | 'lemon' | 'purple' | 'mint')
 *
 * Page fields (page: {...})
 *   seoTitle (≤ 60 chars), seoDescription (≤ 155 chars), period, contextTags[],
 *   headline, subhead, metrics[{ value, label, sub }], facts[] (role / platform / duration strip),
 *   sections[{ label, blocks[] }], relatedPost? (blog slug + teaser)
 *
 * Block types (rendered by src/components/case-studies/Blocks.jsx)
 *   { type: 'text', text }                         plain white card
 *   { type: 'callout', tone, text }                coloured note (tone: coral | sky | ink | lemon | mint)
 *   { type: 'steps', title, items[] }              numbered discovery steps
 *   { type: 'list', title, items[] }               numbered list in a card
 *   { type: 'tiles', items[{ label, value, tone }] }  3-up summary tiles
 *   { type: 'kpis', items[{ label, value, tone }] }   4-up outcome numbers
 *   { type: 'highlight', title, text, kicker }     dark summary card
 *   { type: 'retro', items[] }                     numbered retrospective
 */

const caseStudies = [
  {
    slug: 'checkout-redesign',
    navLabel: 'Checkout Redesign',
    featured: true,
    company: 'Globex Home',
    category: 'D2C E-Commerce',
    title: 'From 71% to 52%: The Checkout Fix That Needed No Rebuild',
    description: '420,000 sessions. Three friction points. Two sprints. A checkout that needed measuring, not rebuilding.',
    stats: [
      { value: '−27%', label: 'Checkout Abandonment' },
      { value: '+41%', label: 'Mobile CVR' },
      { value: '+38%', label: 'Checkout Completion' },
      { value: '420K', label: 'Sessions Analysed' },
    ],
    tags: ['UX Research', 'A/B Testing', 'Mobile-First', 'GA4'],
    theme: 'blush',
    shadow: 'coral',
    page: {
      seoTitle: 'Case Study: Checkout Redesign (−27% abandonment)',
      seoDescription: 'How step-level instrumentation and three targeted fixes cut checkout abandonment from 71% to 52% at a D2C furniture brand.',
      period: '2023',
      contextTags: ['D2C', 'E-Commerce'],
      headline: "71% checkout abandonment isn't a platform problem. It's a measurement problem.",
      subhead: "420,000 sessions. Three friction points. Two sprints. Zero architecture changes. The checkout didn't need to be rebuilt. It needed to be measured.",
      metrics: [
        { value: '71 → 52%', label: 'Checkout Abandonment', sub: 'Before → After' },
        { value: '−27%', label: 'Relative Reduction', sub: 'Two-sprint improvement' },
        { value: '+41%', label: 'Mobile CVR', sub: 'Mobile checkout conversion' },
        { value: '420K', label: 'Sessions Analysed', sub: 'GA4 + session replays' },
      ],
      facts: [
        'Role: Growth PM: instrumentation, diagnosis, test design, stakeholder updates',
        'Platform: Globex Home · D2C furniture · hosted e-commerce',
        'Duration: 6 weeks (2 sprints)',
      ],
      sections: [
        {
          label: 'Before state',
          blocks: [
            { type: 'text', text: 'Checkout abandonment sat at 71%. The business knew the number but not the reason. There was no funnel instrumentation below the product page, so the platform analytics showed one flat abandonment rate with no step-by-step breakdown.' },
            { type: 'callout', tone: 'coral', text: 'Three months of analytics data existed, but nobody had set up custom events for the checkout. The team was optimising from aggregate numbers and anecdotal support tickets, trying to fix a leak they couldn’t see.' },
            { type: 'callout', tone: 'sky', text: 'Published checkout usability research listed a set of common violations, and several of them matched the exact steps where customers were quietly dropping off. The research existed. Nobody had mapped it to this checkout.' },
          ],
        },
        {
          label: 'How I found it',
          blocks: [
            {
              type: 'steps',
              title: 'I built the measurement layer the checkout had always been missing.',
              items: [
                'Configured custom events for every checkout step: cart view, shipping, payment, review and purchase.',
                'Added heatmaps and session recordings, then watched 50+ full checkout sessions on desktop and mobile. The patterns were consistent.',
                'Cross-referenced rage clicks with step drop-off. Three clusters emerged within two weeks: surprise shipping costs, a broken promo field and payment errors with no way to recover.',
              ],
            },
            { type: 'callout', tone: 'ink', text: "What looked like 'high abandonment' was three separate problems, hitting different users at different steps. Treating them as one would have fixed nothing." },
          ],
        },
        {
          label: 'What we shipped',
          blocks: [
            {
              type: 'list',
              title: 'Three targeted fixes. Two sprints. Each validated independently.',
              items: [
                'Fix 1: Show shipping on the cart page. People saw the full cost for the first time at the shipping step, so we showed the complete total before checkout began.',
                'Fix 2: Promo code validation. Inline errors now explain exactly what went wrong: wrong format, expired code or an ineligible item.',
                'Fix 3: Payment error recovery. A generic "something went wrong" became specific copy about card type, expiry or a declined payment, plus a visible retry button.',
              ],
            },
            {
              type: 'tiles',
              items: [
                { label: 'Shipping Display', value: 'Before checkout entry', tone: 'lemon' },
                { label: 'Promo Validation', value: 'Inline error messaging', tone: 'sky' },
                { label: 'Payment Recovery', value: 'Specific retry path', tone: 'mint' },
              ],
            },
          ],
        },
        {
          label: 'What this changed',
          blocks: [
            {
              type: 'kpis',
              items: [
                { label: 'Checkout Abandonment', value: '71 → 52%', tone: 'blush' },
                { label: 'Mobile Conversion', value: '+41%', tone: 'mint' },
                { label: 'Checkout Completion', value: '+38%', tone: 'sky' },
                { label: 'Sprints to Ship', value: '2', tone: 'lemon' },
              ],
            },
            {
              type: 'highlight',
              title: 'No rebuild. No platform migration. Just instrumentation, then targeted fixes.',
              text: 'The checkout template stayed the same. What changed was how well each step worked, and the gains held through the following quarter.',
              kicker: "The checkout didn't need to be rebuilt. It needed to be understood.",
            },
          ],
        },
        {
          label: 'Retrospective',
          blocks: [
            {
              type: 'retro',
              items: [
                'The three problems looked like one because the data only showed the total. Step-level instrumentation was the unlock. Instrument first, then diagnose.',
                'Session recordings should have started earlier. Two weeks of recordings gave more actionable insight than three months of dashboards.',
                'External research is only useful once you test it against your own implementation. Next time I’d do that mapping on day one.',
              ],
            },
          ],
        },
      ],
      relatedPost: {
        slug: 'checkout-abandonment-playbook',
        teaser: 'How we took checkout abandonment from 71% to 52%: the numbers, the three friction points and the fixes.',
      },
    },
  },

  {
    slug: 'lead-scoring',
    navLabel: 'Lead Scoring',
    featured: true,
    company: 'Acme Analytics',
    category: 'B2B GTM · Framework',
    title: 'Two-Stage Lead Scoring: Signals Before the First Outreach',
    description: 'Only a small share of leads is ready to buy. Built the system that finds them before a single outreach message is sent.',
    stats: [
      { value: '8+8', label: 'Scoring Signals' },
      { value: '70+', label: 'Priority Threshold' },
      { value: '24 hrs', label: 'Contact SLA' },
      { value: '2-stage', label: 'Intent + Fit' },
    ],
    tags: ['B2B GTM', 'Lead Scoring', 'Sales Ops', 'AI'],
    theme: 'ink',
    shadow: 'lemon',
    page: {
      seoTitle: 'Case Study: Two-Stage Lead Scoring',
      seoDescription: 'A two-stage lead scoring and routing model: 8 intent signals, 8 fit signals, a 70-point priority threshold and a 24-hour contact SLA.',
      period: '2025',
      contextTags: ['B2B SaaS', 'Sales Ops'],
      headline: 'Most leads are not ready to buy. The job is finding the ones that are.',
      subhead: 'Outreach went to everyone, in the order leads arrived. A two-stage score changed who we called first, and how fast.',
      metrics: [
        { value: '8 + 8', label: 'Scoring Signals', sub: 'Intent + fit' },
        { value: '70+', label: 'Priority Threshold', sub: 'Out of 100' },
        { value: '81%', label: 'Scoring Accuracy', sub: 'vs. closed-won labels' },
        { value: '−30%', label: 'Cost to Book', sub: 'Per qualified meeting' },
      ],
      facts: [
        'Role: PM: model design, sales enablement, rollout',
        'Team: 2 SDRs, 1 data analyst, 1 engineer',
        'Duration: 8 weeks',
      ],
      sections: [
        {
          label: 'Before state',
          blocks: [
            { type: 'text', text: 'SDRs worked the inbox top to bottom. A student downloading a whitepaper got the same follow-up speed as a VP who had visited the pricing page three times.' },
            { type: 'callout', tone: 'coral', text: 'Median time to first contact for the best leads was over two days, because they were queued behind everyone else.' },
          ],
        },
        {
          label: 'The discovery',
          blocks: [
            {
              type: 'steps',
              title: 'I looked at a year of closed-won deals to see what they had in common before the first call.',
              items: [
                'Labelled 400 historical leads as won, lost or never engaged.',
                'Listed every observable signal at sign-up: company size, role, pages viewed, content downloaded and return visits.',
                'Split the signals into intent (behaviour) and fit (firmographics). Fit alone predicted poorly, and the two together did much better.',
              ],
            },
          ],
        },
        {
          label: 'What we built',
          blocks: [
            {
              type: 'list',
              title: 'A score anyone on the team can explain in one sentence.',
              items: [
                'Stage 1: Fit. 8 firmographic signals, 0–50 points.',
                'Stage 2: Intent. 8 behavioural signals, 0–50 points, decaying over 14 days.',
                'Routing: 70+ goes to an SDR within 24 hours, 40–69 to a nurture sequence and under 40 to the newsletter.',
              ],
            },
            {
              type: 'tiles',
              items: [
                { label: 'Hot (70+)', value: 'Call within 24h', tone: 'lemon' },
                { label: 'Warm (40–69)', value: 'Nurture sequence', tone: 'sky' },
                { label: 'Cold (<40)', value: 'Newsletter only', tone: 'mint' },
              ],
            },
          ],
        },
        {
          label: 'What this changed',
          blocks: [
            {
              type: 'kpis',
              items: [
                { label: 'Scoring Accuracy', value: '81%', tone: 'lemon' },
                { label: 'Hot-lead Response', value: '<10 min', tone: 'mint' },
                { label: 'Cost to Book', value: '−30%', tone: 'sky' },
                { label: 'Pipeline Sourced', value: '$120K+', tone: 'blush' },
              ],
            },
            {
              type: 'highlight',
              title: 'Same team, same leads. Different order.',
              text: 'Nobody was hired and no new tool was bought. The gain came from calling the right people first.',
              kicker: 'Prioritisation is a product decision too.',
            },
          ],
        },
        {
          label: 'Retrospective',
          blocks: [
            {
              type: 'retro',
              items: [
                'I would bring the SDRs in during signal selection, not after. Their gut feel matched the data more often than I expected.',
                'Score decay mattered more than any single signal. Old intent is not intent.',
              ],
            },
          ],
        },
      ],
      relatedPost: {
        slug: 'two-stage-lead-scoring',
        teaser: 'How to build a lead score your SDRs can explain: fit and intent, scored separately.',
      },
    },
  },

  {
    slug: 'reporting-adoption-gap',
    navLabel: 'Adoption Gap',
    featured: true,
    company: 'Initech Cloud',
    category: 'B2B SaaS · Analytical',
    title: 'The 12:1 Adoption Gap Nobody Had Measured',
    description: 'For every report viewed in-app, 12 exports went to spreadsheets. I found it in the event logs and took it to leadership.',
    stats: [
      { value: '12:1', label: 'Export Gap' },
      { value: '9:1', label: 'Dashboard Gap' },
      { value: 'Exec', label: 'Escalation' },
      { value: '−41%', label: 'Support Tickets' },
    ],
    tags: ['Product Discovery', 'Data Analysis', 'Executive Comms', 'B2B SaaS'],
    theme: 'ink',
    shadow: 'coral',
    page: {
      seoTitle: 'Case Study: The 12:1 Reporting Adoption Gap',
      seoDescription: 'How event-log analysis exposed a 12:1 gap between exports and in-app reports, and the executive case that changed the roadmap.',
      period: '2024',
      contextTags: ['B2B SaaS', 'Analytics'],
      headline: 'Usage looked healthy. Then I counted the exports.',
      subhead: 'Customers paid for built-in reporting and then did all their reporting in spreadsheets. Nobody had compared the two numbers.',
      metrics: [
        { value: '12:1', label: 'Exports vs. Views', sub: 'Per active account' },
        { value: '9:1', label: 'Sheets vs. Dashboards', sub: 'Top-tier plan' },
        { value: '+120%', label: 'Report Usage', sub: 'After the fixes' },
        { value: '−41%', label: 'Support Tickets', sub: 'Reporting category' },
      ],
      facts: [
        'Role: PM: analysis, executive narrative, follow-up roadmap',
        'Product: Initech Cloud · reporting for small businesses',
        'Duration: 5 weeks',
      ],
      sections: [
        {
          label: 'Before state',
          blocks: [
            { type: 'text', text: 'The reporting module showed steady weekly actives, so it was considered done. The roadmap had moved on.' },
          ],
        },
        {
          label: 'How I found it',
          blocks: [
            {
              type: 'steps',
              title: 'I compared what people did inside the product with what they took out of it.',
              items: [
                'Pulled 90 days of event logs for report views, exports and scheduled emails.',
                'Normalised by account and plan tier. The export-to-view ratio sat at 12:1 and rose with plan size.',
                'Interviewed 8 heavy exporters. Every one rebuilt the same three charts in a spreadsheet.',
              ],
            },
            { type: 'callout', tone: 'ink', text: 'The reports weren’t broken. They were missing the three views customers needed most, so customers built them elsewhere.' },
          ],
        },
        {
          label: 'The executive case',
          blocks: [
            { type: 'list', title: 'One slide per question leadership would ask.', items: ['How big is the gap? 12:1, growing with plan size.', 'Why does it matter? Exports bypass every upsell surface.', 'What would fix it? Three missing views, with an estimated 6-week build.'] },
            {
              type: 'kpis',
              items: [
                { label: 'Report Usage', value: '+120%', tone: 'mint' },
                { label: 'Support Tickets', value: '−41%', tone: 'sky' },
                { label: 'Views Added', value: '3', tone: 'lemon' },
                { label: 'Weeks to Ship', value: '6', tone: 'blush' },
              ],
            },
          ],
        },
        {
          label: 'Retrospective',
          blocks: [
            { type: 'retro', items: ['“Weekly actives” hid the problem. Always ask what people do next.', 'Interviews turned a ratio into a roadmap. The numbers alone would not have.'] },
          ],
        },
      ],
      relatedPost: {
        slug: 'finding-the-adoption-gap',
        teaser: 'The method behind the 12:1 finding: compare what users do inside your product with what they take out of it.',
      },
    },
  },

  {
    slug: 'lead-form',
    navLabel: 'Lead Form',
    company: 'Globex Home',
    category: 'Form Optimization',
    title: 'Lead Form Overhaul: +88% Without a Single New Visitor',
    description: 'A static form with no conditional logic, rebuilt into category-specific modules. No traffic changes. Pure UX.',
    stats: [
      { value: '+88%', label: 'Submission Rate' },
      { value: '−35%', label: 'Mobile Completion Time' },
      { value: '−60%', label: 'Rage Clicks' },
      { value: '−25%', label: 'Form Page Bounce' },
    ],
    tags: ['Behavioral Analytics', 'UX Redesign', 'Mobile'],
    theme: 'blush',
    shadow: 'mint',
    page: {
      seoTitle: 'Case Study: Lead Form Overhaul (+88%)',
      seoDescription: 'Rebuilding a one-size-fits-all lead form into category-specific modules lifted submissions 88% with no change in traffic.',
      period: '2022',
      contextTags: ['D2C', 'Lead Generation'],
      headline: 'The form asked everyone everything. So most people answered nothing.',
      subhead: 'One form served every product category. Half its fields didn’t apply to the person filling it in.',
      metrics: [
        { value: '2.4 → 4.5%', label: 'Submission Rate', sub: 'Before → After' },
        { value: '+88%', label: 'Relative Lift', sub: '28-day window' },
        { value: '−35%', label: 'Completion Time', sub: 'Mobile' },
        { value: '−60%', label: 'Rage Clicks', sub: 'On the form' },
      ],
      facts: ['Role: PM: diagnosis, spec, test design', 'Team: 1 designer, 2 engineers', 'Duration: 4 weeks'],
      sections: [
        {
          label: 'Before state',
          blocks: [{ type: 'text', text: 'A single 14-field form served every product category. Mobile users spent over two minutes on it, if they finished at all.' }],
        },
        {
          label: 'What we shipped',
          blocks: [
            { type: 'list', title: 'Ask less, and ask it in context.', items: ['Split the form into category modules: each asks only what that category needs.', 'Moved optional fields after submission, onto the thank-you page.', 'Added microcopy explaining why each remaining field is needed.'] },
            {
              type: 'kpis',
              items: [
                { label: 'Submissions', value: '+88%', tone: 'blush' },
                { label: 'Completion Time', value: '−35%', tone: 'mint' },
                { label: 'Rage Clicks', value: '−60%', tone: 'sky' },
                { label: 'Fields (median)', value: '14 → 6', tone: 'lemon' },
              ],
            },
          ],
        },
        {
          label: 'Retrospective',
          blocks: [{ type: 'retro', items: ['The best field is the one you don’t ask for yet.', 'Category context did more than any visual polish.'] }],
        },
      ],
    },
  },

  {
    slug: 'notification-system',
    navLabel: 'Notifications',
    company: 'Initech Cloud',
    category: 'Systems Design',
    title: 'Notifications From Zero: 20+ Triggers, One System',
    description: '20+ triggers, a P0–P3 priority order and a 3-per-day cap with conflict rules. Designed from scratch.',
    stats: [
      { value: '20+', label: 'Event Triggers' },
      { value: '3/day', label: 'Cap + Priority Queue' },
      { value: '4', label: 'Regions' },
      { value: 'Tiered', label: 'Plan Logic' },
    ],
    tags: ['Systems Design', 'Notifications', 'Lifecycle'],
    theme: 'sky',
    shadow: 'mint',
    page: {
      seoTitle: 'Case Study: Notification System Design',
      seoDescription: 'Designing a notification system from scratch: 20+ triggers, P0–P3 priorities, a daily cap and conflict resolution across plan tiers.',
      period: '2024',
      contextTags: ['B2B SaaS', 'Lifecycle'],
      headline: 'Every team could send a notification. Nobody decided which one won.',
      subhead: 'Renewal reminders, feature announcements and transactional alerts all fired independently, sometimes five in one morning.',
      metrics: [
        { value: '20+', label: 'Triggers Mapped', sub: 'Across 4 teams' },
        { value: 'P0–P3', label: 'Priority Tiers', sub: 'One queue' },
        { value: '3/day', label: 'Daily Cap', sub: 'Per user' },
        { value: '−52%', label: 'Opt-outs', sub: 'After launch' },
      ],
      facts: ['Role: PM: system design and cross-team alignment', 'Teams: billing, growth, product, support', 'Duration: 6 weeks'],
      sections: [
        {
          label: 'The system I designed',
          blocks: [
            { type: 'list', title: 'One queue, four priorities, one daily cap.', items: ['P0 (transactional): always sent, never counted against the cap.', 'P1 (account health): renewals and failures.', 'P2 (adoption): feature nudges tied to real usage.', 'P3 (announcements): only when nothing more important is queued.'] },
            { type: 'callout', tone: 'sky', text: 'Conflict rule: when two notifications compete for the same slot, the higher priority wins and the lower one is rescheduled, never dropped silently.' },
          ],
        },
        {
          label: 'What this enabled',
          blocks: [
            {
              type: 'kpis',
              items: [
                { label: 'Opt-outs', value: '−52%', tone: 'mint' },
                { label: 'Renewal Click-through', value: '+33%', tone: 'sky' },
                { label: 'Triggers Owned', value: '20+', tone: 'lemon' },
                { label: 'Teams Aligned', value: '4', tone: 'blush' },
              ],
            },
          ],
        },
        {
          label: 'Retrospective',
          blocks: [{ type: 'retro', items: ['Write the priority order down before writing any copy. Agreement on order was the hard part.'] }],
        },
      ],
    },
  },
];

export default caseStudies;

export const caseStudiesBySlug = Object.fromEntries(caseStudies.map((cs) => [cs.slug, cs]));
