/**
 * The setup checklist: everything a new owner of this template needs to provide.
 * Used by the terminal banner (`npm run dev`, `npm run setup:check`), the /setup
 * wizard and the build warning.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { PALETTES } from '../src/lib/palettes.js';

const DEMO_NAME = 'Avery Quinn';
const DEMO_RESUME_MARKER = 'Avery Quinn';
const DEMO_POST_MARKER = 'This is a **demo post**';
const DEMO_CONTENT_MARKER = 'DEMO DATA';
const CONTENT_FILES = ['profile.js', 'experience.js', 'caseStudies.js', 'projects.js', 'testimonials.js'];

const read = (file) => fs.readFile(file, 'utf-8').catch(() => null);

/** Facts about files on disk that the checklist needs. */
export async function gatherFacts(root) {
  const contentDir = path.join(root, 'src', 'content');
  const demoContentFiles = [];
  for (const name of CONTENT_FILES) {
    const text = await read(path.join(contentDir, name));
    if (text?.includes(DEMO_CONTENT_MARKER)) demoContentFiles.push(name);
  }

  const blogDir = path.join(root, 'content', 'blog');
  const postFiles = (await fs.readdir(blogDir).catch(() => [])).filter((f) => f.endsWith('.mdx'));
  const demoPosts = [];
  for (const f of postFiles) if ((await read(path.join(blogDir, f)))?.includes(DEMO_POST_MARKER)) demoPosts.push(f);

  const profile = (await read(path.join(contentDir, 'profile.js'))) || '';
  const portraitIsDemo = /portrait:\s*['"]\/assets\/portrait\.svg['"]/.test(profile);

  const roadmap = (await read(path.join(contentDir, 'roadmap.js'))) || '';
  const roadmapIsDemo = roadmap.includes(DEMO_CONTENT_MARKER);

  const resume = await fs.readFile(path.join(root, 'public', 'assets', 'resume.pdf')).catch(() => null);
  const resumeIsDemo = Boolean(resume && resume.includes(DEMO_RESUME_MARKER));

  const dataLake = (await fs.readdir(path.join(root, 'data-lake')).catch(() => [])).filter((f) => !f.startsWith('.') && f !== 'README.md');
  const indexNowFile = await fs.readdir(path.join(root, 'public')).catch(() => []);

  return { demoContentFiles, demoPosts, postCount: postFiles.length, portraitIsDemo, roadmapIsDemo, resumeIsDemo, dataLakeFiles: dataLake.length, publicFiles: indexNowFile };
}

const isExample = (value) => /example\.(com|org)/i.test(String(value || ''));

/**
 * @returns {{ items: Array<{id, level, title, done, detail, step}>, missingRequired: number, missingRecommended: number }}
 */
export function buildChecklist(site, env, facts) {
  const provider = site.contactForm?.provider || 'demo';
  const social = Object.values(site.social || {}).filter(Boolean);
  const inbox = site.contactForm?.email || site.email;
  const items = [
    // ── Required: the site isn't really yours until these are done ──────
    { id: 'identity', level: 'required', step: 'identity', title: 'Your name, role and bio',
      done: site.name && site.name !== DEMO_NAME, detail: `site.config.js still says "${site.name}".` },
    { id: 'url', level: 'required', step: 'identity', title: 'Your domain',
      done: !isExample(site.url), detail: 'Canonical URLs, sitemap, RSS and OG images need your real domain.' },
    { id: 'email', level: 'required', step: 'contact', title: 'Your email address',
      done: site.email && !isExample(site.email), detail: 'Shown on Contact and used for the contact form.' },
    { id: 'contact-delivery', level: 'required', step: 'contact', title: 'Contact form delivery',
      done: (provider === 'formsubmit' && !isExample(inbox)) || (provider === 'resend' && Boolean(env.RESEND_API_KEY) && !isExample(env.CONTACT_TO_EMAIL || inbox)),
      detail: provider === 'demo' ? 'The form is in demo mode and sends nothing. Choose Resend or FormSubmit.'
        : provider === 'resend' && !env.RESEND_API_KEY ? 'Resend is selected but RESEND_API_KEY is missing.'
        : `Messages would go to ${inbox}. Set your own inbox.` },

    // ── Recommended: what makes the portfolio about you ─────────────────
    { id: 'content', level: 'recommended', step: 'content', title: 'Your experience, case studies and projects',
      done: facts.demoContentFiles.length === 0,
      detail: facts.demoContentFiles.length ? `Still demo data: ${facts.demoContentFiles.join(', ')}. Upload your files and let AI draft them.` : '' },
    { id: 'blog', level: 'recommended', step: 'content', title: 'Blog posts',
      done: facts.demoPosts.length === 0, detail: facts.demoPosts.length ? `${facts.demoPosts.length} demo post(s) in content/blog/.` : '' },
    { id: 'roadmap', level: 'recommended', step: 'content', title: 'Roadmap page',
      done: !site.features?.roadmap || !facts.roadmapIsDemo,
      detail: 'The /roadmap page still shows demo plans. Edit src/content/roadmap.js, or turn features.roadmap off.' },
    { id: 'booking', level: 'recommended', step: 'contact', title: 'Booking link for "Let\'s talk"',
      done: Boolean(site.bookingUrl), detail: 'Without it, "Let\'s talk" buttons go to the contact page.' },
    { id: 'portrait', level: 'recommended', step: 'contact', title: 'Your photo',
      done: !facts.portraitIsDemo, detail: 'The hero still shows the placeholder avatar.' },
    { id: 'resume', level: 'recommended', step: 'contact', title: 'Your resume PDF',
      done: !site.resumeUrl || !facts.resumeIsDemo, detail: 'public/assets/resume.pdf is the demo resume.' },
    { id: 'social', level: 'recommended', step: 'identity', title: 'Social profile links',
      done: social.length > 0 && !social.some((u) => u.includes('your-handle')), detail: 'Replace the your-handle placeholders.' },
    { id: 'palette', level: 'recommended', step: 'colors', title: 'Colour scheme',
      done: Boolean(PALETTES[site.theme?.palette]),
      detail: PALETTES[site.theme?.palette]
        ? `Using ${PALETTES[site.theme.palette].label}${site.theme.accent ? ` with accent ${site.theme.accent}` : ''}.`
        : 'Not chosen yet, so the site uses the default Sunset palette. Pick one so your site does not look like every other copy.' },

    // ── Optional integrations ───────────────────────────────────────────
    { id: 'analytics', level: 'optional', step: 'integrations', title: 'Analytics (GTM / GA4)',
      done: Boolean(site.analytics?.gtmId || site.analytics?.ga4Id), detail: 'No tracking scripts ship until you add an ID.' },
    { id: 'newsletter', level: 'optional', step: 'integrations', title: 'Newsletter sign-ups',
      done: !site.features?.newsletter || Boolean(env.SUPABASE_URL && env.SUPABASE_ANON_KEY),
      detail: site.features?.newsletter ? 'Newsletter is on but SUPABASE_URL / SUPABASE_ANON_KEY are missing.' : 'Off.' },
    { id: 'indexnow', level: 'optional', step: 'integrations', title: 'IndexNow',
      done: !env.INDEXNOW_KEY || facts.publicFiles.includes(`${env.INDEXNOW_KEY}.txt`),
      detail: env.INDEXNOW_KEY ? `Add public/${env.INDEXNOW_KEY}.txt.` : 'Off.' },
  ].map((item) => ({ ...item, done: Boolean(item.done) }));

  return {
    items,
    missingRequired: items.filter((i) => i.level === 'required' && !i.done).length,
    missingRecommended: items.filter((i) => i.level === 'recommended' && !i.done).length,
  };
}

/** Coloured terminal summary. */
export function formatChecklist({ items, missingRequired, missingRecommended }, url) {
  const c = (code, s) => (process.stdout.isTTY ? `\x1b[${code}m${s}\x1b[0m` : s);
  const lines = ['', c('1', '  Portfolio setup')];
  if (!missingRequired && !missingRecommended) {
    lines.push(c('32', '  ✓ Everything is set up.'), '');
    return lines.join('\n');
  }
  for (const level of ['required', 'recommended']) {
    const open = items.filter((i) => i.level === level && !i.done);
    if (!open.length) continue;
    lines.push(c(level === 'required' ? '31' : '33', `  ${level === 'required' ? 'Needed' : 'Recommended'}:`));
    for (const i of open) lines.push(`    ${c(level === 'required' ? '31' : '33', '○')} ${i.title}${i.detail ? c('2', `: ${i.detail}`) : ''}`);
  }
  if (url) lines.push('', `  ${c('1', '→ Finish setup in your browser:')} ${c('36', url)}`);
  lines.push('');
  return lines.join('\n');
}
