/**
 * Contact-form delivery. Configure with `contactForm` in site.config.js:
 *   provider 'resend': posts to /api/contact, which emails you through Resend
 *     (needs RESEND_API_KEY on the server; works in `npm run dev` too).
 *   provider 'formsubmit': posts to https://formsubmit.co/ajax/<email> (confirm the
 *     address once from the activation email FormSubmit sends you).
 *   provider 'demo': resolves without sending, so the form works while you set up.
 * If the optional Supabase client is configured, each message is also stored in
 * a `contact_submissions` table (best effort, never blocks delivery).
 */
import site from '@site';
import { supabase } from '@/lib/supabaseClient';

async function storeInSupabase({ name, email, phone, message }, utm) {
  if (!supabase) return;
  try {
    await supabase.from('contact_submissions').insert([{
      name: name.slice(0, 100),
      email: email.slice(0, 100),
      phone: phone.slice(0, 20),
      message: message.slice(0, 2000),
      utm_source: utm.utm_source || null,
      utm_medium: utm.utm_medium || null,
      utm_campaign: utm.utm_campaign || null,
      referrer: utm.referrer || null,
      landing_page: utm.landing_page || null,
    }]);
  } catch (_) {
    // Storage is optional.
  }
}

async function sendViaFormSubmit({ name, email, phone, message }, utm) {
  const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(site.contactForm.email || site.email)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      name,
      email,
      phone,
      message,
      _subject: `New message from ${site.name}'s portfolio`,
      _replyto: email,
      _template: 'table',
      _captcha: 'false',
      _utm_source: utm.utm_source || '',
      _utm_medium: utm.utm_medium || '',
      _utm_campaign: utm.utm_campaign || '',
      _referrer: utm.referrer || '',
    }),
  });
  if (!res.ok) throw new Error('Failed to send');
}

async function sendViaApi(fields, utm) {
  const cleanUtm = Object.fromEntries(Object.entries(utm).filter(([, v]) => typeof v === 'string' && v));
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...fields, utm: cleanUtm }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Failed to send');
  }
}

/** Resolves on success, throws on failure. */
export async function sendContactMessage(fields, utm = {}) {
  await storeInSupabase(fields, utm);
  const provider = site.contactForm?.provider || 'demo';
  if (provider === 'resend') return sendViaApi(fields, utm);
  if (provider === 'formsubmit') return sendViaFormSubmit(fields, utm);
  if (import.meta.env.DEV) console.info('[contact] demo provider: message not sent', fields);
  return new Promise((resolve) => setTimeout(resolve, 600));
}
