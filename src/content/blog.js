/**
 * blog.js: blog settings. Posts themselves live in /content/blog/*.mdx.
 *
 * Each post's frontmatter has a `pillar` that must be one of the keys of PILLARS
 * (tools/validate-posts.mjs enforces this). Rename or add pillars freely.
 * `accent` and `text` are full Tailwind classes so the JIT compiler keeps them.
 */
import site from '../../site.config.js';

export const blogPage = {
  eyebrow: 'Blog',
  title: 'Notes from shipped work',
  subtitle: 'Short, practical write-ups on product, growth and AI, each grounded in a real before and after.',
};

/** Shown in the author box under each post. */
export const authorBio = {
  short: `${site.role} writing about growth, B2B SaaS and AI products.`,
  long: `${site.role} at Acme Analytics. Cut checkout abandonment from 71% to 52% at Globex Home. Every post is grounded in shipped work with real numbers.`,
};

export const PILLARS = {
  pm: { label: 'Product Management', accent: 'bg-lemon', text: 'text-lemon' },
  growth: { label: 'Growth & CRO', accent: 'bg-coral', text: 'text-coral' },
  agents: { label: 'AI Agents', accent: 'bg-purple', text: 'text-purple' },
};

/**
 * Call-to-action box at the end of each post, chosen by pillar.
 * A CTA with `action: 'book'` opens the booking modal (or /contact if no bookingUrl is set).
 */
const linkedin = site.social.linkedin
  ? [{ label: 'Connect on LinkedIn', href: site.social.linkedin, external: true }]
  : [];

export const PILLAR_CTA = {
  pm: {
    title: 'Thinking about product differently?',
    body: 'Explore the decisions behind the work, talk through a product challenge, or connect.',
    ctas: [{ label: "Let's talk", action: 'book' }, { label: 'See the work', href: '/work' }, ...linkedin],
  },
  growth: {
    title: 'Curious how these numbers were found?',
    body: 'Browse the case studies behind the checkout and form results, or say hello.',
    ctas: [{ label: "Let's talk", action: 'book' }, { label: 'See the work', href: '/work' }, ...linkedin],
  },
  agents: {
    title: 'Want to see how these are built?',
    body: 'Browse the open-source projects and demos behind the ideas in this post.',
    ctas: [{ label: 'See the projects', href: '/work' }],
  },
};

/** Newsletter box copy (shown only when features.newsletter is on in site.config.js). */
export const LEAD_MAGNETS = {
  all: { title: 'New posts by email', desc: 'One email when something ships: real before and after, no fluff.' },
  pm: { title: 'One-page PRD template', desc: 'The short, decision-focused PRD format from the blog.' },
  growth: { title: 'Checkout CRO checklist', desc: 'The checklist behind the checkout case study.' },
  agents: { title: 'AI feature discovery template', desc: 'A template for mapping a workflow before writing an AI spec.' },
};
