/**
 * Renders site.config.js from a config object, keeping the explanatory comments,
 * so the file stays pleasant to edit by hand after the wizard has written it.
 */
import { toJs } from './serialize.mjs';

const v = (value, indent = 1) => toJs(value ?? '', indent);

/** Deep-merge `patch` into `base` (arrays and primitives replace). */
export function mergeConfig(base, patch) {
  const out = { ...base };
  for (const [key, value] of Object.entries(patch || {})) {
    out[key] =
      value && typeof value === 'object' && !Array.isArray(value) && base[key] && typeof base[key] === 'object'
        ? mergeConfig(base[key], value)
        : value;
  }
  return out;
}

export function renderSiteConfig(c) {
  const known = new Set([
    'name', 'shortName', 'initial', 'role', 'tagline', 'description', 'location', 'url', 'email', 'whatsapp',
    'whatsappDisplay', 'bookingUrl', 'bookingTitle', 'resumeUrl', 'resumeLabel', 'mapUrl', 'social',
    'twitterHandle', 'contactForm', 'analytics', 'features', 'theme',
  ]);
  const extra = Object.entries(c).filter(([k]) => !known.has(k));
  const social = c.social || {};

  return `/**
 * site.config.js — the one file to edit when you make this template yours.
 *
 * Everything that identifies *you* (name, URL, contact details, social links,
 * integrations) lives here. Page copy and portfolio data live in src/content/.
 *
 * This file is plain JavaScript with no imports so it can be read by both the
 * React app (via the \`@site\` alias) and the Node build tools in tools/ and scripts/.
 *
 * The easiest way to edit it: run \`npm run dev\` and open http://localhost:3000/setup.
 * The setup wizard writes this file for you (and keeps API keys in .env.local, never here).
 */

const siteConfig = {
  // ── Identity ────────────────────────────────────────────────────────────
  name: ${v(c.name)},
  shortName: ${v(c.shortName)}, // shown in the header logo
  initial: ${v(c.initial)}, // used for the favicon and author avatar
  role: ${v(c.role)},
  tagline: ${v(c.tagline)},
  description:
    ${v(c.description)},
  location: ${v(c.location || {})},

  // ── URLs ────────────────────────────────────────────────────────────────
  // Production origin with no trailing slash. Used for canonical URLs, sitemap, RSS, OG images.
  // (Redirect www ↔ bare domain in your host's domain settings, e.g. Vercel → Domains.)
  url: ${v(c.url)},

  // ── Contact ─────────────────────────────────────────────────────────────
  email: ${v(c.email)},
  // International format without spaces, e.g. '15550100199'. Leave '' to hide WhatsApp everywhere.
  whatsapp: ${v(c.whatsapp)},
  whatsappDisplay: ${v(c.whatsappDisplay)},
  // Google Calendar appointment schedule (calendar.app.google/… or calendar.google.com/…),
  // Calendly or Cal.com link. Opens in a modal.
  // Leave '' and every "Let's talk" button sends people to /contact instead.
  // Using another provider? Add its origin to \`frame-src\` in vercel.json.
  bookingUrl: ${v(c.bookingUrl)},
  bookingTitle: ${v(c.bookingTitle)},
  // Resume served from public/. Leave '' to hide every resume link.
  resumeUrl: ${v(c.resumeUrl)},
  resumeLabel: ${v(c.resumeLabel)},
  mapUrl: ${v(c.mapUrl)},

  // ── Social profiles (leave '' for any you don't use) ─────────────────────
  social: {
    linkedin: ${v(social.linkedin, 2)},
    github: ${v(social.github, 2)},
    x: ${v(social.x, 2)},
    instagram: ${v(social.instagram, 2)},
  },
  twitterHandle: ${v(c.twitterHandle)}, // for twitter:site meta; '' to omit

  // ── Contact form ────────────────────────────────────────────────────────
  // 'resend'     emails each message to you via Resend (api/contact.js; needs RESEND_API_KEY).
  // 'formsubmit' posts to https://formsubmit.co/ajax/<email> (no backend or key needed).
  // 'demo'       shows a success toast without sending anything, useful while you set up.
  // \`email\` is where messages are delivered.
  contactForm: ${v(c.contactForm || { provider: 'demo', email: '' })},

  // ── Analytics (leave blank to ship no tracking scripts) ─────────────────
  analytics: {
    gtmId: ${v(c.analytics?.gtmId, 2)}, // e.g. 'GTM-XXXXXXX'
    ga4Id: ${v(c.analytics?.ga4Id, 2)}, // e.g. 'G-XXXXXXXXXX'
  },

  // ── Optional features ───────────────────────────────────────────────────
  features: {
    // Newsletter box on /blog. Needs SUPABASE_URL + SUPABASE_ANON_KEY on the server (see README).
    // Requires a host that runs api/subscribe.js (Vercel does out of the box).
    newsletter: ${Boolean(c.features?.newsletter)},
    // Dismissible "Currently: …" strip above the home hero (text lives in src/content/profile.js).
    statusBanner: ${c.features?.statusBanner !== false},
    // Now / Next / Later page at /roadmap.
    roadmap: ${c.features?.roadmap !== false},
  },

  // ── Colours ─────────────────────────────────────────────────────────────
  // palette: '' (not chosen yet, shows Sunset) | 'sunset' | 'ocean' | 'forest' | 'berry' | 'citrus' | 'graphite' (see src/lib/palettes.js).
  // accent:  optional hex (e.g. '#0EA5E9') to replace the palette's primary accent.
  theme: ${v(c.theme || { palette: '', accent: '' })},
${extra.map(([k, val]) => `  ${k}: ${toJs(val, 1)},\n`).join('')}};

export default siteConfig;
`;
}
