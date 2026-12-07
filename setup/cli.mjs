#!/usr/bin/env node
/**
 * Prints the setup checklist.
 *   node setup/cli.mjs          full checklist (npm run setup:check)
 *   node setup/cli.mjs --warn   only warn about missing required items (runs before every build)
 */
import site from '../site.config.js';
import { buildChecklist, formatChecklist, gatherFacts } from './checks.mjs';
import { effectiveEnv } from './env.mjs';

const root = process.cwd();
const checklist = buildChecklist(site, await effectiveEnv(root), await gatherFacts(root));

if (process.argv.includes('--warn')) {
  const missing = checklist.items.filter((i) => i.level === 'required' && !i.done);
  if (missing.length) {
    console.warn(`\n⚠ Building with setup unfinished: ${missing.map((i) => i.title.toLowerCase()).join(', ')}.`);
    console.warn('  Run `npm run setup` to finish it. The build continues.\n');
  }
} else {
  console.log(formatChecklist(checklist, 'http://localhost:3000/setup (run `npm run setup`)'));
}
