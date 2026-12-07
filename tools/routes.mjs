/**
 * Single source of truth for the site's static routes, shared by the build
 * scripts (sitemap, prerender, verification). Derived from site.config.js and
 * src/content/caseStudies.js, so adding a case study needs no script changes.
 */
import site from '../site.config.js';
import caseStudies from '../src/content/caseStudies.js';

export { site, caseStudies };

export const SITE_URL = site.url.replace(/\/$/, '');

export const CASE_STUDY_ROUTES = caseStudies.map((cs) => `/case-studies/${cs.slug}`);

/** Every prerendered, indexable route except the blog. */
export const STATIC_ROUTES = [
  '/',
  '/about',
  '/experience',
  '/work',
  ...CASE_STUDY_ROUTES,
  '/contact',
  ...(site.features.roadmap ? ['/roadmap'] : []),
];
