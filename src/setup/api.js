/**
 * Client for the dev-only setup API served by setup/plugin.mjs.
 * Everything under src/setup/ is loaded only by `npm run dev`, never by the production build.
 */
const BASE = '/__setup/api/';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function api(route, body) {
  const init = {
    method: body === undefined ? 'GET' : 'POST',
    headers: { 'Content-Type': 'application/json', 'x-portfolio-setup': '1' },
    body: body === undefined ? undefined : JSON.stringify(body),
  };
  // Vite restarts the dev server for a moment after .env.local changes; retry through that.
  let res;
  for (let attempt = 0; ; attempt += 1) {
    try {
      res = await fetch(BASE + route, init);
      if (res.status !== 502 && res.status !== 503) break;
    } catch {
      if (attempt >= 12) throw new Error('The dev server is not answering. Is `npm run dev` still running?');
    }
    if (attempt >= 12) break;
    await wait(500);
  }
  const data = await res.json().catch(() => ({ error: `The setup server answered ${res.status}.` }));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);
  return data;
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export const formatBytes = (n) => (n < 1024 ? `${n} B` : n < 1024 ** 2 ? `${Math.round(n / 1024)} KB` : `${(n / 1024 ** 2).toFixed(1)} MB`);

/** Booking hosts the site's CSP (vercel.json frame-src) already allows. */
export const BOOKING_HOSTS = ['calendar.app.google', 'calendar.google.com', 'calendly.com', 'cal.com'];

export function checkBookingUrl(value) {
  if (!value) return { ok: true };
  let url;
  try { url = new URL(value); } catch { return { ok: false, message: 'Paste the full link, starting with https://.' }; }
  if (url.protocol !== 'https:') return { ok: false, message: 'The link must start with https://.' };
  if (!BOOKING_HOSTS.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`))) {
    return { ok: true, warning: `${url.hostname} is not in the site's frame-src list. Add https://${url.hostname} to frame-src in vercel.json or the booking modal stays blank.` };
  }
  return { ok: true };
}

export function checkSiteUrl(value) {
  if (!value) return { ok: false, message: 'Required.' };
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return { ok: false, message: 'Use https://.' };
    if (/example\.(com|org)$/.test(url.hostname)) return { ok: false, message: 'Replace example.com with your own domain.' };
    if (url.pathname !== '/' || url.search) return { ok: false, message: 'Just the origin, e.g. https://www.yourname.com' };
    return { ok: true };
  } catch {
    return { ok: false, message: 'Paste the full address, e.g. https://www.yourname.com' };
  }
}

export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || ''));
