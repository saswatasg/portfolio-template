/**
 * POST /api/contact: emails contact-form messages to you through Resend.
 * Used when contactForm.provider is 'resend' in site.config.js.
 * Environment variables are documented in api/_resend.js and .env.example.
 */
import { z } from 'zod';
import { resendConfig, sendEmail, contactEmail } from './_resend.js';

const schema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('Invalid email').max(100),
  phone: z.string().trim().max(20).optional().default(''),
  message: z.string().trim().min(10, 'Message is too short').max(2000),
  utm: z.record(z.string(), z.string().max(300)).optional().default({}),
  // Honeypot: real visitors never fill this hidden field.
  company: z.string().max(0).optional(),
});

const rateMap = new Map();
function isRateLimited(req, limit = 5, windowMs = 60_000) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.headers['x-real-ip'] || 'unknown';
  const now = Date.now();
  const entry = rateMap.get(ip);
  if (!entry || now > entry.reset) {
    rateMap.set(ip, { count: 1, reset: now + windowMs });
    return false;
  }
  entry.count += 1;
  return entry.count > limit;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (JSON.stringify(req.body || {}).length > 8192) return res.status(413).json({ error: 'Payload too large' });

  const config = resendConfig();
  if (!config.apiKey) return res.status(503).json({ error: 'Email delivery is not configured yet.' });
  if (isRateLimited(req)) return res.status(429).json({ error: 'Too many messages. Please try again in a minute.' });

  const parsed = schema.safeParse(req.body || {});
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues?.[0]?.message || 'Invalid message' });

  const { utm, ...fields } = parsed.data;
  delete fields.company;
  try {
    await sendEmail({ ...config, ...contactEmail(fields, utm) });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('[api/contact] Resend error:', error.message);
    return res.status(502).json({ error: 'Could not send your message. Please email me directly.' });
  }
}
