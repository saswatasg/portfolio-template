import { useRef, useState } from 'react';
import { api, checkBookingUrl, fileToBase64, isEmail } from '../api';
import { useConfigForm } from '../useConfigForm';
import { Card, Field, TextInput, SecretInput, SaveBar, Btn, Notice, Code, ExternalLink } from '../ui';
import { cn } from '@/lib/utils';

const PROVIDERS = [
  { id: 'resend', label: 'Resend', text: 'Each message is emailed to you, sent from your own domain. Has a free tier. Needs an API key.' },
  { id: 'formsubmit', label: 'FormSubmit', text: 'No account or key. The first message triggers a one-time activation email to your inbox.' },
  { id: 'demo', label: 'Demo', text: 'Shows a success message and sends nothing. Only for trying the template.' },
];

const pick = (c, env) => ({
  email: c.email || '',
  whatsapp: c.whatsapp || '',
  whatsappDisplay: c.whatsappDisplay || '',
  provider: c.contactForm?.provider || 'demo',
  inbox: c.contactForm?.email || '',
  resendKey: '',
  from: env.CONTACT_FROM_EMAIL?.value || '',
  to: env.CONTACT_TO_EMAIL?.value || '',
  bookingUrl: c.bookingUrl || '',
  bookingTitle: c.bookingTitle || '',
  resumeLabel: c.resumeLabel || '',
  showResume: Boolean(c.resumeUrl),
});

const toRequests = (v) => {
  const env = { CONTACT_FROM_EMAIL: v.from.trim(), CONTACT_TO_EMAIL: v.to.trim() };
  if (v.resendKey.trim()) env.RESEND_API_KEY = v.resendKey.trim();
  return {
    env: v.provider === 'resend' ? env : {},
    patch: {
      email: v.email.trim(),
      whatsapp: v.whatsapp.replace(/[^\d]/g, ''),
      whatsappDisplay: v.whatsapp.trim() ? (v.whatsappDisplay.trim() || `+${v.whatsapp.replace(/[^\d]/g, '')}`) : '',
      contactForm: { provider: v.provider, email: (v.inbox.trim() || v.email.trim()) },
      bookingUrl: v.bookingUrl.trim(),
      bookingTitle: v.bookingTitle.trim(),
      resumeLabel: v.resumeLabel.trim(),
      resumeUrl: v.showResume ? '/assets/resume.pdf' : '',
    },
  };
};

export default function ContactStep({ state, onState }) {
  const form = useConfigForm(state, onState, pick, toRequests);
  const { values: v, set } = form;
  const input = (key, props = {}) => <TextInput value={v[key]} onChange={(e) => set(key, e.target.value)} {...props} />;
  const booking = checkBookingUrl(v.bookingUrl.trim());
  const emailError = !v.email.trim() ? 'Required.' : !isEmail(v.email) ? 'Not a valid email.' : /example\.(com|org)$/.test(v.email) ? 'This is the demo address.' : '';
  const resendSaved = state.env.RESEND_API_KEY?.set;

  return (
    <div className="space-y-6">
      <Card title="How people reach you">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Email" error={emailError} hint="Shown on the Contact page.">{input('email', { type: 'email', autoComplete: 'email' })}</Field>
          <Field label="WhatsApp number" optional hint="International format, digits only, e.g. 15550100199. Leave empty to hide WhatsApp.">{input('whatsapp', { inputMode: 'tel' })}</Field>
          {v.whatsapp.trim() && <Field label="WhatsApp, as displayed" optional hint="e.g. +1 555 010 0199">{input('whatsappDisplay')}</Field>}
        </div>
      </Card>

      <Card title="Contact form delivery" description="Where messages from the form on /contact go.">
        <div className="grid sm:grid-cols-3 gap-3" role="radiogroup" aria-label="Contact form provider">
          {PROVIDERS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={v.provider === p.id}
              onClick={() => set('provider', p.id)}
              className={cn('text-left rounded-xl border-2 p-4', v.provider === p.id ? 'border-ink bg-blush shadow-[3px_3px_0_rgb(var(--c-ink))]' : 'border-ink/20 hover:border-ink/50')}
            >
              {p.id === 'resend' && <p className="text-[10px] font-black uppercase tracking-widest text-coral mb-0.5">Recommended</p>}
              <p className="font-black text-ink">{p.label}</p>
              <p className="text-xs text-ink/65 mt-1">{p.text}</p>
            </button>
          ))}
        </div>

        {v.provider !== 'demo' && (
          <div className="mt-4">
            <Field label="Send messages to" hint={`Defaults to ${v.email || 'your email above'}.`} error={v.inbox && !isEmail(v.inbox) ? 'Not a valid email.' : /example\.(com|org)$/.test(v.inbox) ? 'This is the demo address. Messages would go nowhere.' : ''}>
              {input('inbox', { type: 'email', placeholder: v.email })}
            </Field>
          </div>
        )}

        {v.provider === 'resend' && (
          <div className="mt-4 space-y-4 rounded-xl bg-canvas border-2 border-ink/10 p-4">
            <ol className="text-sm text-ink/80 list-decimal list-inside space-y-1">
              <li>Create a free account at <ExternalLink href="https://resend.com/signup">resend.com</ExternalLink>.</li>
              <li>Under <b>API Keys</b>, create a key with <i>Sending access</i> and paste it below.</li>
              <li>Under <b>Domains</b>, add and verify your domain, then set the sender below. Until then the test sender <Code>onboarding@resend.dev</Code> only delivers to the address you signed up with.</li>
            </ol>
            <Field label="RESEND_API_KEY" hint="Saved to .env.local. On Vercel, add it under Settings → Environment Variables too.">
              <SecretInput saved={resendSaved} value={v.resendKey} onChange={(e) => set('resendKey', e.target.value)} />
            </Field>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Sender (CONTACT_FROM_EMAIL)" optional hint="e.g. Portfolio <hello@yourdomain.com>, on a verified domain.">{input('from', { placeholder: 'Portfolio <onboarding@resend.dev>' })}</Field>
              <Field label="Override recipient (CONTACT_TO_EMAIL)" optional hint="Only if it should differ from “Send messages to”.">{input('to', { type: 'email' })}</Field>
            </div>
            <TestEmail disabled={form.dirty || !resendSaved} />
          </div>
        )}
      </Card>

      <Card
        title={'Booking link for "Let\'s talk"'}
        description="Every “Let's talk” button opens this in a modal. Leave it empty and those buttons go to /contact."
      >
        <Field label="Booking URL" optional error={!booking.ok ? booking.message : ''} warning={booking.warning} hint="Google Calendar appointment schedule, Calendly or Cal.com.">
          {input('bookingUrl', { inputMode: 'url', placeholder: 'https://calendar.app.google/…' })}
        </Field>
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-bold">How to get a Google Calendar booking link</summary>
          <ol className="mt-2 list-decimal list-inside space-y-1 text-ink/80">
            <li>Open <ExternalLink href="https://calendar.google.com">Google Calendar</ExternalLink>, click <b>Create</b> → <b>Appointment schedule</b>.</li>
            <li>Set the title (e.g. “30-min intro call”), duration and your available hours, then <b>Save</b>.</li>
            <li>Open the schedule, click <b>Share</b>, and copy the <b>booking page link</b>. It looks like <Code>https://calendar.app.google/AbC123…</Code>.</li>
            <li>Paste it above. Bookings land in your calendar with a Meet link.</li>
          </ol>
          <p className="mt-2 text-xs text-ink/60">Appointment schedules need a Google Workspace plan or a personal account with booking pages enabled.</p>
        </details>
        <div className="mt-4">
          <Field label="Modal title" optional>{input('bookingTitle')}</Field>
        </div>
      </Card>

      <Card title="Photo and resume">
        <div className="grid md:grid-cols-2 gap-6">
          <Upload
            label="Your photo"
            hint="Square, about 400×400. JPG, PNG, WebP or AVIF. Saved as public/assets/me.*"
            accept=".jpg,.jpeg,.png,.webp,.avif,.svg"
            target="portrait"
            done={!state.facts.portraitIsDemo}
            onState={onState}
          />
          <div className="space-y-3">
            <Upload label="Resume PDF" hint="Saved as public/assets/resume.pdf and linked from the site." accept=".pdf" target="resume" done={!state.facts.resumeIsDemo} onState={onState} />
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={v.showResume} onChange={(e) => set('showResume', e.target.checked)} className="w-4 h-4" />
              Show resume links on the site
            </label>
            {v.showResume && <Field label="Resume link label" optional hint="e.g. Product Manager, Acme">{input('resumeLabel')}</Field>}
          </div>
        </div>
      </Card>

      <SaveBar {...form} onSave={form.save} onReset={form.reset} />
    </div>
  );
}

function TestEmail({ disabled }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  async function send() {
    setBusy(true);
    setMsg(null);
    try {
      const r = await api('test-email', {});
      setMsg({ tone: 'success', text: `Sent from ${r.from} to ${r.to}. Check that inbox (and spam).` });
    } catch (e) {
      setMsg({ tone: 'error', text: e.message });
    }
    setBusy(false);
  }
  return (
    <div className="space-y-2">
      <Btn variant="outline" onClick={send} busy={busy} disabled={disabled}>Send a test email</Btn>
      {disabled && <p className="text-xs text-ink/60">Save first to send a test.</p>}
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </div>
  );
}

function Upload({ label, hint, accept, target, done, onState }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  async function pickFile(file) {
    if (!file) return;
    setBusy(true);
    setMsg(null);
    try {
      onState(await api('upload', { target, name: file.name, data: await fileToBase64(file) }));
      setMsg({ tone: 'success', text: `${file.name} saved.` });
    } catch (e) {
      setMsg({ tone: 'error', text: e.message });
    }
    setBusy(false);
  }
  return (
    <div className="space-y-2">
      <p className="text-xs font-black tracking-widest text-ink/70 uppercase">{label}</p>
      <div className="flex items-center gap-3">
        <Btn variant="outline" onClick={() => ref.current?.click()} busy={busy}>{done ? 'Replace' : 'Upload'}</Btn>
        <span className={cn('text-xs font-bold', done ? 'text-emerald-700' : 'text-amber-800')}>{done ? 'Yours' : 'Still the demo file'}</span>
      </div>
      <input ref={ref} type="file" accept={accept} className="sr-only" onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ''; }} />
      <p className="text-xs text-ink/60">{hint}</p>
      {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
    </div>
  );
}
