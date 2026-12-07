/**
 * site.config.js — the one file to edit when you make this template yours.
 *
 * Everything that identifies *you* (name, URL, contact details, social links,
 * integrations) lives here. Page copy and portfolio data live in src/content/.
 *
 * This file is plain JavaScript with no imports so it can be read by both the
 * React app (via the `@site` alias) and the Node build tools in tools/ and scripts/.
 *
 * Every value below is DEMO DATA. The person, companies and numbers are fictional.
 *
 * The easiest way to fill this in: run `npm run dev` and open http://localhost:3000/setup.
 * The setup wizard writes this file for you (and keeps API keys in .env.local, never here).
 */

const siteConfig = {
  // ── Identity ────────────────────────────────────────────────────────────
  name: 'Avery Quinn',
  shortName: 'Avery', // shown in the header logo
  initial: 'A', // used for the favicon and author avatar
  role: 'Product Manager',
  tagline: 'Product Manager. Shipping outcomes, not features.',
  description:
    'Avery Quinn is a product manager working on growth, B2B SaaS and AI products. Case studies, shipped work and writing, all with the numbers.',
  location: { city: 'Lisbon', country: 'Portugal', countryCode: 'PT', timezone: 'WET (UTC+0)' },

  // ── URLs ────────────────────────────────────────────────────────────────
  // Production origin with no trailing slash. Used for canonical URLs, sitemap, RSS, OG images.
  // (Redirect www ↔ bare domain in your host's domain settings, e.g. Vercel → Domains.)
  url: 'https://www.example.com',

  // ── Contact ─────────────────────────────────────────────────────────────
  email: 'hello@example.com',
  // International format without spaces, e.g. '15550100199'. Leave '' to hide WhatsApp everywhere.
  whatsapp: '15550100199',
  whatsappDisplay: '+1 555 010 0199',
  // Google Calendar appointment schedule (calendar.app.google/… or calendar.google.com/…),
  // Calendly or Cal.com link. Opens in a modal.
  // Leave '' and every "Let's talk" button sends people to /contact instead.
  // Using another provider? Add its origin to `frame-src` in vercel.json.
  bookingUrl: '',
  bookingTitle: "Let's talk: free, no pitch",
  // Resume served from public/. Leave '' to hide every resume link.
  resumeUrl: '/assets/resume.pdf',
  resumeLabel: 'Product Manager, Acme Analytics',
  mapUrl: 'https://www.openstreetmap.org/search?query=Lisbon',

  // ── Social profiles (remove any you don't use) ──────────────────────────
  social: {
    linkedin: 'https://www.linkedin.com/in/your-handle',
    github: 'https://github.com/your-handle',
    x: 'https://x.com/your-handle',
    instagram: '',
  },
  twitterHandle: '@your-handle', // for twitter:site meta; '' to omit

  // ── Contact form ────────────────────────────────────────────────────────
  // 'resend'     emails each message to you via Resend (api/contact.js; needs RESEND_API_KEY).
  // 'formsubmit' posts to https://formsubmit.co/ajax/<email> (no backend or key needed).
  // 'demo'       shows a success toast without sending anything, useful while you set up.
  // `email` is where messages are delivered.
  contactForm: { provider: 'demo', email: 'hello@example.com' },

  // ── Analytics (leave blank to ship no tracking scripts) ─────────────────
  analytics: {
    gtmId: '', // e.g. 'GTM-XXXXXXX'
    ga4Id: '', // e.g. 'G-XXXXXXXXXX'
  },

  // ── Optional features ───────────────────────────────────────────────────
  features: {
    // Newsletter box on /blog. Needs SUPABASE_URL + SUPABASE_ANON_KEY on the server (see README).
    // Requires a host that runs api/subscribe.js (Vercel does out of the box).
    newsletter: false,
    // Dismissible "Currently: …" strip above the home hero (text lives in src/content/profile.js).
    statusBanner: true,
    // Now / Next / Later page at /roadmap.
    roadmap: true,
  },

  // ── Colours ─────────────────────────────────────────────────────────────
  // palette: '' (not chosen yet, shows Sunset) | 'sunset' | 'ocean' | 'forest' | 'berry' | 'citrus' | 'graphite' (see src/lib/palettes.js).
  // accent:  optional hex (e.g. '#0EA5E9') to replace the palette's primary accent.
  theme: { palette: '', accent: '' },
};

export default siteConfig;
