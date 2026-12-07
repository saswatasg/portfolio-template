/**
 * Files the owner hands over (photo, resume, IndexNow key), written the same way
 * by the /setup wizard and by `node setup/agent.mjs`.
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';

export const PORTRAIT_EXT = ['.jpg', '.jpeg', '.png', '.webp', '.svg', '.avif'];

/** Save the photo as public/assets/me.<ext> and point the home hero at it. */
export async function savePortrait(root, buffer, ext, name) {
  ext = ext.toLowerCase();
  if (!PORTRAIT_EXT.includes(ext)) throw new Error('Use a JPG, PNG, WebP, AVIF or SVG image.');
  const file = `me${ext === '.jpeg' ? '.jpg' : ext}`; // never overwrites the demo portrait.svg
  await fs.writeFile(path.join(root, 'public', 'assets', file), buffer);
  const profilePath = path.join(root, 'src', 'content', 'profile.js');
  const profile = await fs.readFile(profilePath, 'utf-8');
  const alt = `Photo of ${String(name || 'me')}`.replace(/\\/g, '').replace(/'/g, "\\'");
  await fs.writeFile(profilePath, profile
    .replace(/portrait:\s*(['"])[^'"]*\1/, `portrait: '/assets/${file}'`)
    .replace(/portraitAlt:\s*(['"])(?:\\.|(?!\1).)*\1/, `portraitAlt: '${alt}'`));
  return `public/assets/${file}`;
}

/** Save the resume as public/assets/resume.pdf. The caller sets resumeUrl in site.config.js. */
export async function saveResume(root, buffer) {
  if (buffer.subarray(0, 5).toString() !== '%PDF-') throw new Error('The resume must be a PDF.');
  await fs.writeFile(path.join(root, 'public', 'assets', 'resume.pdf'), buffer);
  return 'public/assets/resume.pdf';
}

/** IndexNow proves ownership with public/<key>.txt containing the key. */
export async function saveIndexNowKey(root, key) {
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key || '')) return null;
  await fs.writeFile(path.join(root, 'public', `${key}.txt`), key);
  return `public/${key}.txt`;
}
