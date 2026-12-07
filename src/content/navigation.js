/**
 * navigation.js: header and footer links.
 * Pages behind a feature flag (e.g. /roadmap) are filtered out automatically when the flag is off.
 */
import site from '../../site.config.js';

/** Header links, left to right. `activeFor` also highlights the link on these path prefixes. */
export const headerNav = [
  { name: 'Work', path: '/work', activeFor: ['/case-studies'] },
  { name: 'Experience', path: '/experience' },
  { name: 'About', path: '/about' },
  { name: 'Blog', path: '/blog' },
  { name: 'Contact', path: '/contact' },
];

export const footerPages = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/experience', label: 'Experience' },
  { to: '/work', label: 'Work' },
  { to: '/blog', label: 'Blog' },
  { to: '/contact', label: 'Contact' },
  ...(site.features.roadmap ? [{ to: '/roadmap', label: 'Roadmap' }] : []),
];

/** One-line blurb under the footer logo. */
export const footerBlurb = site.tagline;
