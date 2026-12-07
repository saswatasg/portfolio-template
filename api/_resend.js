/**
 * Minimal Resend client (https://resend.com/docs/api-reference/emails/send-email).
 * Files starting with "_" in api/ are helpers, not routes.
 *
 * Environment:
 *   RESEND_API_KEY       required
 *   CONTACT_FROM_EMAIL   sender, e.g. 'Portfolio <hello@yourdomain.com>' (domain verified in Resend).
 *                        Defaults to Resend's test sender, which can only deliver to the
 *                        address you signed up to Resend with.
 *   CONTACT_TO_EMAIL     where messages go (defaults to contactForm.email in site.config.js)
 */
import site from '../site.config.js';

export const DEFAULT_FROM = 'Portfolio <onboarding@resend.dev>';

export function resendConfig(env = process.env) {
  return {
    apiKey: env.RESEND_API_KEY || '',
    from: env.CONTACT_FROM_EMAIL || DEFAULT_FROM,
    to: env.CONTACT_TO_EMAIL || site.contactForm?.email || site.email,
  };
}

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Send one email. Resolves with Resend's response JSON, throws with a readable message. */
export async function sendEmail({ apiKey, from, to, subject, text, html, replyTo }) {
  if (!apiKey) throw new Error('RESEND_API_KEY is not set.');
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject, text, html, ...(replyTo ? { reply_to: replyTo } : {}) }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || `Resend returned ${res.status}`);
  return data;
}

/** Turn a contact-form submission into an email. */
export function contactEmail({ name, email, phone, message }, utm = {}) {
  const rows = [
    ['Name', name],
    ['Email', email],
    ['Phone', phone || '—'],
    ['Source', [utm.utm_source, utm.utm_medium, utm.utm_campaign].filter(Boolean).join(' / ') || '—'],
    ['Landing page', utm.landing_page || '—'],
  ];
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${message}`;
  const html = `<table cellpadding="6" style="font-family:sans-serif;font-size:14px">${rows
    .map(([k, v]) => `<tr><td style="color:#666">${k}</td><td><strong>${escapeHtml(v)}</strong></td></tr>`)
    .join('')}</table><p style="font-family:sans-serif;font-size:15px;white-space:pre-wrap">${escapeHtml(message)}</p>`;
  return { subject: `New message from ${name} via ${site.name}'s portfolio`, text, html, replyTo: email };
}
