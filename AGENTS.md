# Building someone's portfolio with this template

Instructions for AI coding agents (Claude Code, Codex and similar). Follow them when
a person asks you to build, set up or update their portfolio with this repository.

**The deal with the person:** they gather a few things beforehand, answer your
questions, and sign in when a service asks. **You do everything else:** install,
read their material, decide, write, check, preview and publish. Assume they are not
a developer.

## Ground rules

1. **Plain language.** No jargon, no stack traces. Say what you are doing in one line
   per phase ("Installing what the site needs, about 2 minutes").
2. **Never make them run commands, edit files or move files around** (except signing
   in to a service in their browser, and DNS changes at their domain registrar).
   If a command needs a sign-in prompt only they can answer, tell them the exact command and wait.
3. **Ask in batches, not one at a time.** Two rounds of questions (Phase 3), then one round
   of feedback on the preview (Phase 5). Use your question tool for choices when you have one
   (in Claude Code: `AskUserQuestion`, up to 4 questions per call); otherwise one numbered message.
4. **Lead with your best guess** so most answers are "yes". ("I found hi@jordan.dev in
   your resume. Use it for the contact form?")
5. **Decide everything else yourself** (Phase 4) and list what you decided at the end.
6. **Never invent facts.** Employers, titles, dates, numbers, quotes and links come only
   from their material or their answers. A case study needs at least one real number.
7. **Secrets** (API keys) go only into `.env.local` through `node setup/agent.mjs env`
   (values on stdin) and to Vercel through `node setup/agent.mjs push-env`. Never put them
   in `site.config.js`, a commit, a command line or your replies. Don't echo a key back.
8. **Ask before anything public or costly:** publishing, pushing to GitHub, sending email
   to anyone but them. Never buy anything (domains included).
9. Their material stays in `data-lake/`, which Git ignores. Never commit it.

## Phase 0 · Get the code

If you are not already inside this repository, clone it into a new folder named
`my-portfolio` in the current directory:

```bash
git clone https://github.com/saswatasg/portfolio-template.git my-portfolio
```

No Git yet? Download the zip instead and unpack it:
`https://github.com/saswatasg/portfolio-template/archive/refs/heads/main.zip`.
Then work inside `my-portfolio/` for everything below. Rename the remote so a later push
never goes to the template: `git remote rename origin template`.

## Phase 1 · Install everything (do not ask, just do it)

The project needs **Node.js 22** (see `.nvmrc`) and Git. Check with `node -v` and `git --version`.
Install whatever is missing, choosing the first option that works:

| System | Node.js 22 | Git |
|---|---|---|
| macOS with Homebrew | `brew install node@22 && brew link --overwrite --force node@22` | `brew install git` |
| macOS without Homebrew | nvm: `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh \| bash`, then `. ~/.nvm/nvm.sh && nvm install 22` | `xcode-select --install` (the person clicks **Install** in the dialog) |
| Windows | `winget install -e --id OpenJS.NodeJS.LTS` (or nvm-windows, then `nvm install 22`) | `winget install -e --id Git.Git` |
| Linux | nvm, as for macOS | `sudo apt-get install -y git` (or the distro's equivalent; the person may need to enter their password) |

A newer Node (24) usually works too; prefer 22 if you have the choice. Then:

```bash
npm install
node setup/agent.mjs status
```

`status` prints JSON: what is still demo data or missing (`todo`), which keys are set, and the palettes.
Do not use the browser wizard (`npm run setup`); this playbook replaces it. Don't install
the Vercel or GitHub CLIs globally: use `npx vercel@latest` and `gh` only if already installed.

## Phase 2 · Read their material

The person was asked to put everything in one folder (resume PDF, LinkedIn PDF, a photo,
notes on their best projects, recommendations). Ask where it is if they did not say, then:

```bash
node setup/agent.mjs add-material "<their folder>"     # copies supported files into data-lake/
node setup/agent.mjs materials                         # writes all text, PDFs included, to setup/.cache/materials.md
```

Read `setup/.cache/materials.md` completely. Look at every image it lists. Pick:

- **Photo:** the image that is a portrait of one person (a file named `photo.*` wins).
- **Resume:** the PDF that is their resume or CV (a file named `resume.pdf` wins).

If a PDF was skipped as scanned, read it yourself if you can (Claude Code reads PDFs and
images directly); otherwise mention it in round 2.

## Phase 3 · Ask the questions

### Round 1: choices (one question-tool call)

| # | Question | Options (first is the default) |
|---|---|---|
| 1 | What should this site help you get? | A new job · Freelance or consulting clients · Both · A professional presence |
| 2 | Which colour feel? (Name all six in the question: Sunset warm coral, Ocean electric blue, Forest moss green, Berry hot pink, Citrus orange and sky blue, Graphite monochrome with red) | You pick for me (Recommended) · Sunset · Ocean · Forest (others via "Other") |
| 3 | How should contact-form messages reach you? | Email via Resend (Recommended if they have a Resend key) · FormSubmit (no account, confirm one email) · You decide |
| 4 | Put it online when it's ready? | Yes, publish on Vercel (free) · Not yet, just on my computer |

### Round 2: details (one message, numbered, with your guesses filled in)

Ask only what the material did not answer, and say what happens if they skip:

1. **Email** for visitors to reach you. (Guess from the resume. Required.)
2. **Your domain**, if you own one (e.g. `yourname.com`). Skip → a free `…vercel.app` address.
3. **Google Calendar booking link** (`https://calendar.app.google/…`). Skip → "Let's talk" goes to the contact page.
4. **Resend API key** (only if they chose Resend; starts with `re_`). Skip → FormSubmit.
   If their Resend domain is verified, the sender address too (e.g. `hello@yourname.com`).
5. **Anything to highlight or keep off the site?** (A project to feature, an employer or number that is confidential.)
6. **What are you working on now, and next?** Skip → no status line, no roadmap page.
7. **Links** to add that the material lacks (LinkedIn, GitHub, X, Instagram). Skip → only the ones found.
8. **Phone/WhatsApp** to show? Skip → hidden.

If something they said contradicts the material, ask once in a short follow-up. Otherwise move on.

## Phase 4 · Decide (without asking)

| Decision | Rule |
|---|---|
| Case studies | 2 to 5 with the clearest problem → action → result **and a real number**. Best first. Feature at most 3, chosen for their goal (job: scope and impact; clients: outcomes for clients). |
| Palette, if "you pick" | Product, business, marketing → `sunset`. Engineering, data, finance → `ocean` or `graphite`. Design, creative, media → `berry` or `citrus`. Health, education, climate, non-profit → `forest`. No accent. |
| Contact delivery, if "you decide" | Resend if they gave a key, else FormSubmit. Never leave `demo`. |
| Site URL | `https://<their domain>` (use `https://www.<domain>` if they typed www). No domain → the production `vercel.app` URL after the first deploy, else leave as is until publishing. |
| Tagline, headline, page descriptions, slide layouts, card colours, icons, tags | Your call, from the material, in their voice (first person, plain, no hype). |
| Status banner | On if their current role or focus is known (`features.statusBanner`), else off. |
| Roadmap page | On only if they answered question 6: then rewrite `src/content/roadmap.js` from their answer (remove the `DEMO DATA` line). Otherwise `features.roadmap: false`. |
| Demo blog posts | Removed (the `apply` step does it). The blog page stays, ready for their first post. |
| Newsletter, analytics | Off unless they asked. |
| Demo leftovers | Always set `whatsapp` and `whatsappDisplay` to `''` unless they gave a number; set `twitterHandle` to their X handle or `''`; set `mapUrl` to `https://www.openstreetmap.org/search?query=<their city>`. |

## Phase 5 · Build it

1. **Get the exact schema:** `node setup/agent.mjs brief`, then read `setup/.cache/brief.md` in full.
   It gives every field, the allowed values and an example of each shape.
2. **Write the content** to `setup/.cache/draft-agent.json`, one JSON object with the keys
   `identity`, `caseStudies`, `projects`, `profile`, `experience`, `testimonials`, `pages`.
   Write case studies and projects first, then link to their real slugs and company ids.
3. **Check, then apply:**
   ```bash
   node setup/agent.mjs apply setup/.cache/draft-agent.json --dry-run
   node setup/agent.mjs apply setup/.cache/draft-agent.json
   ```
   `apply` backs everything up, writes `src/content/*` and the identity in `site.config.js`,
   removes the demo posts, runs the content checks, and rolls back if they fail. Fix the
   draft and apply again until it passes. `node setup/agent.mjs undo` restores the backup.
4. **Settings** (one JSON patch; include only what applies):
   ```bash
   node setup/agent.mjs config '{"url":"https://www.yourname.com","email":"…","contactForm":{"provider":"resend","email":"…"},"bookingUrl":"…","theme":{"palette":"ocean","accent":""},"features":{"roadmap":false,"statusBanner":true,"newsletter":false},"whatsapp":"","whatsappDisplay":"","twitterHandle":"","mapUrl":"…","social":{"linkedin":"…","github":"","x":"","instagram":""}}'
   ```
5. **Keys** (values on stdin, never on the command line):
   ```bash
   node setup/agent.mjs env <<'EOF'
   RESEND_API_KEY=…
   CONTACT_TO_EMAIL=…
   EOF
   ```
   Add `CONTACT_FROM_EMAIL=Portfolio <hello@theirdomain.com>` only if their domain is verified in
   Resend. Without it, Resend's test sender only delivers to the address their Resend account uses,
   so tell them that if the two differ.
6. **Photo and resume:** `node setup/agent.mjs photo "<image>"` and `node setup/agent.mjs resume "<pdf>"`.
   No resume? `node setup/agent.mjs config '{"resumeUrl":""}'` hides the links.
7. **Check it all:** `npm run build` and `npm test` must pass. Fix and repeat until they do.
   `node setup/agent.mjs status` should show nothing in `todo` except what they chose to skip.
8. **Email test** (Resend only): `node setup/agent.mjs test-email`, then ask them to look for it (and in spam).
9. **Show them:** `npm run preview` serves the built site at http://localhost:3000. Open it in a
   browser if you can, look at Home, Work, a case study, About, Contact, and fix anything broken
   or awkward first. Then give them the link and ask one question: **"Anything you'd like changed?"**
   Apply what they say, rebuild, and show again. Stop the preview when done.

## Phase 6 · Publish (only if they said yes)

1. **Sign in:** run `npx vercel@latest login`. If it prints a link or code, give it to them and
   wait; if your shell cannot handle the prompt, ask them to run that exact command
   (in Claude Code they can type `! npx vercel@latest login`). This is their only sign-in.
2. **Create the project:** `npx vercel@latest link --yes` (the project is named after the folder).
3. **Copy the keys:** `node setup/agent.mjs push-env`.
4. **Deploy:** `npx vercel@latest deploy --prod --yes`. Note the production URL.
5. **No domain?** Set `url` to the production `https://<project>.vercel.app` address with
   `config`, run `npm run build`, and deploy again.
6. **Their domain:** `npx vercel@latest domains add <domain>` and `npx vercel@latest domains inspect <domain>`.
   Tell them exactly which DNS records to add at their registrar (type, name, value), in a short
   list. That is their only other manual step. The site works on the vercel.app address meanwhile.
7. **Optional, ask first:** "Keep a copy on GitHub so it updates automatically when changed?" If yes
   and `gh` is installed and signed in: `gh repo create <name> --private --source . --push`, then
   `npx vercel@latest git connect`. Commit first, and never add `data-lake/` or `.env.local`.

## Phase 7 · Hand over

Finish with one short message:

- The live link (or how to open the local preview).
- **What you decided for them**, as a short list (palette, featured case studies, what you left out and why).
- **What they skipped** and the one sentence to say to you later to add it.
- **How to change things later:** "Open Claude Code (or Codex) in the `my-portfolio` folder and say what you want,
  for example *add a case study about …*, *change the colours to Forest*, *write a blog post about …*. "
- Where the keys are: `.env.local` on this computer and in Vercel, nowhere else.

## Later requests

- **Edit content:** change `src/content/*.js` or `site.config.js` directly (small edits), or write a
  new draft and `apply` it (big rewrites). Then `npm run build`, and if published,
  `npx vercel@latest deploy --prod --yes` (or commit and push if GitHub is connected).
- **New blog post:** add `content/blog/<slug>.mdx` with the frontmatter described in `README.md`
  (Writing blog posts). `npm run build` reports anything missing.
- **New key:** `node setup/agent.mjs env` then `push-env`, then deploy.

## Reference

- `node setup/agent.mjs` with no arguments lists every command.
- `README.md` documents every file, feature and integration.
- The browser wizard (`npm run setup`) does the same job with forms, for people who prefer that.
