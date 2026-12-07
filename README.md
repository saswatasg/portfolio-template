# Portfolio Template

A bold, neo-brutalist portfolio site for product managers, growth people and anyone who wants to show **shipped work with the numbers**. It ships with a full set of demo content for a fictional PM, Avery Quinn.

**The easy way:** paste one prompt into Claude Code (or Codex). It installs everything, reads your resume and notes, asks you a handful of questions, decides the rest, builds the site and puts it online. See [Build it with Claude](#build-it-with-claude-recommended) and the step-by-step [PDF guide](docs/Portfolio-Template-Guide.pdf).

Prefer forms? Run `npm run dev` and a **setup wizard** in your browser does the same job.

**Stack:** React 18 · Vite · Tailwind CSS · Framer Motion · MDX · shadcn/ui (Radix)

## What's included

- **Home:** hero with rotating metric slides, status banner, skills marquee, "How I work" cards, case-study highlights, testimonials and latest writing.
- **Work** (`/work`): case studies, a shipped-work grid filtered by company, and open-source projects. Each one has a popup preview.
- **Case studies** (`/case-studies/<slug>`): full pages built from data. Add an object to an array and the route, sitemap, prerender and RSS entry are all generated.
- **Experience** (`/experience`) and **About** (`/about`): a timeline, roles with achievements, education, certifications and skills.
- **Blog** (`/blog`): MDX posts with content pillars, an answer box, FAQ schema, diagrams, related posts, reading time and per-post OG images.
- **Contact** (`/contact`): a validated form (Resend or FormSubmit, optional Supabase storage), WhatsApp, a booking modal (Google Calendar, Calendly or Cal.com) and a resume download.
- **Roadmap** (`/roadmap`, optional): a Now / Next / Later board with an ROI calculator.
- **SEO and performance:**
  - Every route is prerendered to static HTML, with per-page meta, canonical URLs and JSON-LD (Person, WebSite, Article, Breadcrumb, FAQ, SoftwareApplication).
  - Generated automatically: sitemap, RSS feed, `robots.txt`, `llms.txt` and 1200×630 OG images.
  - Analytics scripts are only included if you set an ID.
- **Setup wizard** (`/setup`, dev only): a first-run checklist, AI drafting from your own files through Claude Code or Codex, secrets kept in `.env.local`, and six colour palettes.
- **Guard rails:**
  - A post validator checks frontmatter, title and description lengths, internal links, FAQ shape and brand casing.
  - A prerender verifier checks there is one H1 per page plus a canonical URL, title, description and OG tags.
  - Vitest content tests, ESLint, and a GitHub Actions workflow (with a Gitleaks secret scan) run on every push.

## Build it with Claude (recommended)

You need **Claude Code** (or Codex), signed in, and about 30 minutes. Nothing else to install: the assistant installs Node, Git and the project's packages itself.

1. **Put these in one folder** (for example `Desktop/portfolio-material`): your resume as `resume.pdf`, your LinkedIn profile as a PDF (profile → More → Save to PDF), a square photo named `photo.jpg`, notes on your 2 to 5 best projects with the numbers, and any recommendations people wrote about you.
2. **Have these to hand** (all optional): your Google Calendar booking-page link, a [Resend](https://resend.com) API key, your domain name, a free [Vercel](https://vercel.com/signup) account.
3. **Open Claude Code in any folder and paste:**

   ```text
   Build my portfolio website with the template at https://github.com/saswatasg/portfolio-template.
   Clone it into a new folder called my-portfolio, read its AGENTS.md, and follow it from start to finish.
   My material is in: <your folder>
   ```

4. **Answer its questions.** One round of choices (goal, colours, contact method, publish or not), one round of details with its guesses filled in. Everything else it decides and tells you at the end.
5. **Sign in to Vercel** when it asks (one browser click), and add the DNS records it lists if you have a domain.

[`AGENTS.md`](AGENTS.md) is the playbook the assistant follows; [`setup/agent.mjs`](setup/agent.mjs) holds the commands it uses to write your files safely (backups, checks, rollback, keys only in `.env.local`). The [PDF guide](docs/Portfolio-Template-Guide.pdf) explains every step and every question.

## Quick start (by hand)

Requires Node 22 (see `.nvmrc`).

```bash
npm install
```

```bash
npm run dev
```

The dev server runs at http://localhost:3000. The first time, the terminal prints what is still missing and your browser opens the setup wizard at http://localhost:3000/setup.

To build and preview the production site:

```bash
npm run build && npm run preview
```

## Setup wizard

`npm run dev` checks what still needs your input and, while anything required is missing, opens **http://localhost:3000/setup**. Open it again any time with `npm run setup`, or print the checklist with `npm run setup:check`. The wizard runs only inside the local dev server: it is not part of the build and is never deployed.

| Step | What it asks for | Where it is saved |
| --- | --- | --- |
| **Your data + AI** | Your resume, LinkedIn PDF, reviews, project notes, recommendations (PDF, Markdown, text, CSV, JSON, HTML or images). Then Claude Code or Codex drafts every page from them | Files: `data-lake/` · Draft: `src/content/*.js` and `site.config.js` after you apply it |
| **Identity** | Name, role, tagline, description, location, domain, social links | `site.config.js` |
| **Contact & booking** | Email, WhatsApp, how the contact form delivers (Resend, FormSubmit or demo), your Google Calendar booking link, photo and resume PDF | `site.config.js`, `.env.local`, `public/assets/` |
| **Colours** | One of six palettes (Sunset, Ocean, Forest, Berry, Citrus, Graphite) and an optional custom accent, with a live preview | `site.config.js` → `theme` |
| **Integrations** | GTM / GA4, newsletter and Supabase, IndexNow | `site.config.js`, `.env.local` |
| **Launch** | What is left, and which environment variables to copy to your host | — |

### Drafting your content with AI

The wizard uses the AI coding tool you already have, **Claude Code** or **Codex**, signed in with your own account. It never asks for an API key.

1. Install one of them and sign in once, in a terminal:
   - **Claude Code:** `npm install -g @anthropic-ai/claude-code`, then run `claude` and sign in.
   - **Codex:** `npm install -g @openai/codex`, then `codex login`.

   The wizard finds them on your `PATH` (and in the usual install folders). If yours lives elsewhere, start the dev server with `CLAUDE_BIN=/path/to/claude` or `CODEX_BIN=/path/to/codex`.
2. Drop your files into the wizard (or straight into `data-lake/`). The folder is gitignored, so your raw material never reaches the repository. PDFs need selectable text; scanned PDFs are skipped, so add those pages as images.
3. Click **Draft my pages**. The wizard turns your files into text and pipes them to the CLI with tools switched off (Claude Code: `claude -p --disallowedTools "*"`; Codex: `codex exec --sandbox read-only`), so it only reads and answers. The model is told to use only facts from your files and to leave gaps empty rather than invent anything. It writes case studies, experience, projects, the Home and About copy, testimonials (only real ones it finds) and SEO descriptions, in a few minutes, on your Claude Code or Codex plan.
4. Review the draft, then **Apply**. The wizard backs up the current files to `setup/.backups/`, writes the new ones, optionally deletes the demo blog posts, and runs the content tests. If a test fails, nothing changes. **Undo** restores the backup.

After applying, edit anything in `src/content/` by hand. The AI draft is a starting point, not the final word.

### Where keys go

Every key the wizard asks for (Resend, Supabase, IndexNow) is written to `.env.local`, which is gitignored and never sent to the browser. `site.config.js` holds no secrets. When you deploy, copy those keys into your host's environment variables.

To stop the browser opening `/setup` on its own, finish the required items or run `SETUP_OPEN=false npm run dev`.

## Make it yours by hand

Prefer editing files directly? Everything the wizard changes is in two places.

### 1. `site.config.js`: who you are

| Field | What it does |
| --- | --- |
| `name`, `shortName`, `initial`, `role`, `tagline`, `description` | Identity used in the header, footer, meta tags, JSON-LD, favicon and OG images |
| `location` | Shown on About and Contact, and added to Person schema |
| `url` | Production origin (no trailing slash). Used for canonical URLs, the sitemap, RSS and OG images |
| `email`, `whatsapp`, `whatsappDisplay` | Contact details. Set `whatsapp: ''` to hide WhatsApp everywhere |
| `bookingUrl`, `bookingTitle` | Calendar link opened in a modal by every "Let's talk" button. If empty, the buttons go to `/contact` instead |
| `resumeUrl`, `resumeLabel` | A PDF in `public/`. Set `resumeUrl: ''` to hide resume links |
| `social`, `twitterHandle` | Profile links for the footer, contact page and `sameAs`. Empty values are skipped |
| `contactForm.provider`, `contactForm.email` | `'resend'` (emails you through `api/contact.js`), `'formsubmit'` (no key needed) or `'demo'` (shows a toast and sends nothing), and the inbox messages go to |
| `analytics.gtmId`, `analytics.ga4Id` | Leave blank to ship no tracking scripts |
| `features` | Turn on `newsletter`, `statusBanner` and `roadmap` |
| `theme.palette`, `theme.accent` | Colour scheme: `'sunset'`, `'ocean'`, `'forest'`, `'berry'`, `'citrus'` or `'graphite'`, plus an optional hex accent. Drives every colour on the site, the favicon and the OG images. Palettes live in `src/lib/palettes.js` |

### 2. `src/content/`: what you've done

| File | Content |
| --- | --- |
| `profile.js` | Status banner, hero and its slides, marquee tags, "How I work" cards and the whole About page |
| `experience.js` | Timeline, roles (achievements, linked case studies) and earlier roles |
| `caseStudies.js` | Every case study: card fields plus a `page` made of sections and typed blocks. The header comment documents each block type |
| `projects.js` | Companies (for filters), shipped-work highlights and open-source projects |
| `testimonials.js` | Quotes on the home page. Leave the array empty to hide the section |
| `blog.js` | Blog page copy, author bio, content pillars and pillar CTAs |
| `roadmap.js` | Roadmap columns and ROI calculator defaults |
| `seo.js` | Default and per-page titles and descriptions (≤ 60 and ≤ 155 chars; the tests check this) |
| `navigation.js` | Header links, footer pages and the footer blurb |
| `contact.js` | Contact page copy |

Colours in content files are **names** (`coral`, `lemon`, `sky`, `mint`, `ink`, `blush`, `white`). They map to Tailwind classes in `src/lib/theme.js`, so Tailwind's JIT never misses a class. The names are slots, not fixed colours: in the Ocean palette, `coral` is the primary blue. The palette sets them as CSS variables, so changing `theme.palette` recolours everything. Icons are also names, mapped to Lucide icons in `src/lib/icons.jsx`.

### 3. Images and files

- `public/assets/portrait.svg`: the placeholder photo. Upload yours in the wizard (saved as `public/assets/me.*`), or add any image and update `hero.portrait` in `profile.js`.
- `public/assets/resume.pdf`: your resume.
- `public/blog-assets/`: diagrams used in posts.

## Writing blog posts

Add `content/blog/<slug>.mdx`. The filename must match `slug`.

```mdx
---
title: "Under 60 characters"
description: "Under 155 characters."
slug: "my-post"
date: 2026-01-15
updated: 2026-01-15
pillar: pm                 # a key of PILLARS in src/content/blog.js
targetKeyword: "primary keyword"
secondaryKeywords: ["one", "two"]
anchorProject: checkout-redesign   # a case-study slug or open-source project id
faq:                       # 3–5 items, answers ≤ 155 chars
  - q: "Question?"
    a: "Answer."
---

import AnswerBox from '@/components/blog/AnswerBox';
import FAQ from '@/components/blog/FAQ';
import Figure from '@/components/blog/Figure';

<AnswerBox>Three to five lines that answer the target keyword directly.</AnswerBox>

## A section

<Figure src="/blog-assets/diagram.svg" alt="…" caption="…" />

<FAQ items={frontmatter.faq} />
```

`npm run build` runs `tools/validate-posts.mjs` first. The build fails if a post:

- is missing a required field
- has a title or description that is too long
- has a date in the future
- links internally to a post or case study that doesn't exist
- has no `AnswerBox`, `FAQ` or `Figure`
- has no external source link
- lowercases a company name from `projects.js`

The three demo posts show every pattern. Delete them when you have your own.

## Integrations (all optional)

### Contact form

**Resend (recommended).** Messages are emailed to you by `api/contact.js` (validation, honeypot and rate limit included).

1. Create a Resend account and an API key with sending access.
2. Set `contactForm: { provider: 'resend', email: 'you@yourdomain.com' }` and `RESEND_API_KEY` (the wizard does both).
3. Verify your domain in Resend and set `CONTACT_FROM_EMAIL`, e.g. `Portfolio <hello@yourdomain.com>`. Until then, Resend's test sender only delivers to the address you signed up with.

The wizard can send a test email. Locally, `npm run dev` serves `api/contact.js` too.

**FormSubmit.** Set `contactForm: { provider: 'formsubmit', email: 'you@yourdomain.com' }`. No key is needed. The first submission sends FormSubmit's activation email; confirm it once and messages start arriving.

To also store messages in Supabase, set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then create the table:

```sql
create table contact_submissions (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  name text, email text, phone text, message text,
  utm_source text, utm_medium text, utm_campaign text, referrer text
);
alter table contact_submissions enable row level security;
create policy "anon can insert" on contact_submissions for insert to anon with check (true);
```

### Newsletter

1. Set `features.newsletter: true`.
2. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` as server environment variables.
3. Create the table:

```sql
create table email_subscribers (
  id bigint generated always as identity primary key,
  created_at timestamptz default now(),
  email text unique not null,
  pillar text, source text,
  utm_source text, utm_medium text, utm_campaign text, referrer text
);
alter table email_subscribers enable row level security;
create policy "anon can insert" on email_subscribers for insert to anon with check (true);
```

The signup form posts to `api/subscribe.js`, a Vercel serverless function. It returns `503` until those variables are set.

### Booking

Paste a Google Calendar appointment schedule, Calendly or Cal.com URL into `bookingUrl`. For Google: Calendar → **Create** → **Appointment schedule**, set your hours, save, then **Share** and copy the booking page link (`https://calendar.app.google/…`). For any other provider, add its origin to `frame-src` in the Content-Security-Policy in `vercel.json`.

### Analytics

Set `analytics.gtmId` and/or `analytics.ga4Id`. Scripts load after the page is idle, so they never block first paint.

### IndexNow

1. Set the `INDEXNOW_KEY` secret in GitHub.
2. Add `public/<key>.txt` containing the key. (Saving a key in the wizard creates this file for you.)

CI pings Bing and Yandex with your URLs after each push to `main`.

## Deploy

The template is set up for **Vercel**: `vercel.json` has the SPA rewrites, security headers (CSP, HSTS), cache rules and redirects.

1. Push to GitHub and import the repo in Vercel. The build command and output directory are already in `vercel.json`.
2. Set your domain and update `url` in `site.config.js`.
3. Add the environment variables the live site uses (see `.env.example`; the wizard's Launch step lists the ones you set).

Other static hosts (Netlify, Cloudflare Pages) also work. Serve `dist/`, rewrite unknown paths to `/index.html`, and port the headers if you want them. `api/contact.js` (Resend) and `api/subscribe.js` (newsletter) are the only parts that need serverless functions.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on :3000 (generates sitemap, RSS and post stats first). Prints the setup checklist and opens `/setup` while required items are missing |
| `npm run setup` | Dev server, opening the setup wizard |
| `npm run setup:check` | Print the setup checklist |
| `npm run build` | Warn about unfinished setup → validate posts → generate static files → Vite build → OG images → prerender → verify |
| `npm run preview` | Serve the production build on :3000 |
| `npm run lint` | ESLint |
| `npm test` | Vitest: post validation and content integrity (slugs, themes, SEO lengths, cross-references) |

## Project structure

```
site.config.js           ← identity, contact, integrations, feature flags, colour scheme
src/content/             ← all page copy and portfolio data
content/blog/            ← MDX posts
src/pages/               ← route components (CaseStudy.jsx renders every case study)
src/components/          ← layout, home, blog, case-study blocks, shadcn/ui
src/lib/                 ← palettes, theme map, icons, blog loader, contact sender, Supabase client
AGENTS.md / CLAUDE.md    ← the playbook Claude Code and Codex follow to build a portfolio from your material
docs/                    ← the PDF guide
src/setup/               ← the /setup wizard UI (dev only)
setup/                   ← wizard server and agent.mjs (the agent's commands): checklist, .env.local writer, drafting, config writer
data-lake/               ← your source files for AI drafting (gitignored)
plugins/                 ← Vite plugin that writes <head> from site.config.js; rehype table wrapper
tools/                   ← routes, post validator, sitemap/RSS/llms.txt generator, OG images, IndexNow
scripts/                 ← prerender + prerender verifier
api/                     ← contact.js (Resend) and subscribe.js (newsletter), Vercel functions
tests/                   ← Vitest suites
```

## License

MIT. See [LICENSE](LICENSE). The demo person, companies, testimonials and numbers are fictional. Replace them before you publish.
