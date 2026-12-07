/**
 * seo.js: <title> and meta description for each static page.
 * Keep titles ≤ 60 characters and descriptions ≤ 155; scripts/verify-prerender.mjs fails the build otherwise.
 * Case-study and blog pages take their SEO text from caseStudies.js and post frontmatter.
 */
import site from '../../site.config.js';

export const defaultSeo = {
  title: `${site.name} | ${site.role}`,
  description: site.description,
};

export const pageSeo = {
  '/': defaultSeo,
  '/about': {
    title: `About | ${site.name}`,
    description: `${site.role} across B2B SaaS, D2C e-commerce and AI. Background, education, skills and what I care about.`,
  },
  '/experience': {
    title: `Experience | ${site.name}`,
    description: 'Roles, results and the case studies behind them, from growth at a D2C brand to AI features in B2B SaaS.',
  },
  '/work': {
    title: `Work | ${site.name}`,
    description: 'Featured case studies with metrics, shipped product highlights and open-source projects.',
  },
  '/contact': {
    title: `Contact | ${site.name}`,
    description: `Get in touch with ${site.name} about product roles, collaborations or just to say hello.`,
  },
  '/blog': {
    title: `Blog | ${site.name}`,
    description: 'Practical notes on product management, growth and AI, each grounded in shipped work with real numbers.',
  },
  '/roadmap': {
    title: `Roadmap | ${site.name}`,
    description: 'Now, next and later: what is shipping on this site, plus a checkout ROI calculator.',
  },
};
