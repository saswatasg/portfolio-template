import { checkSiteUrl } from '../api';
import { useConfigForm } from '../useConfigForm';
import { Card, Field, TextInput, TextArea, SaveBar } from '../ui';

const SOCIAL = [
  ['linkedin', 'LinkedIn', 'https://www.linkedin.com/in/your-handle'],
  ['github', 'GitHub', 'https://github.com/your-handle'],
  ['x', 'X / Twitter', 'https://x.com/your-handle'],
  ['instagram', 'Instagram', 'https://www.instagram.com/your-handle'],
];

const pick = (c) => ({
  name: c.name || '',
  shortName: c.shortName || '',
  initial: c.initial || '',
  role: c.role || '',
  tagline: c.tagline || '',
  description: c.description || '',
  city: c.location?.city || '',
  country: c.location?.country || '',
  countryCode: c.location?.countryCode || '',
  timezone: c.location?.timezone || '',
  url: c.url || '',
  twitterHandle: c.twitterHandle || '',
  ...Object.fromEntries(SOCIAL.map(([k]) => [`social_${k}`, c.social?.[k] || ''])),
});

const toRequests = (v) => ({
  patch: {
    name: v.name.trim(),
    shortName: v.shortName.trim() || v.name.trim().split(/\s+/)[0],
    initial: (v.initial.trim() || v.name.trim()[0] || '').toUpperCase(),
    role: v.role.trim(),
    tagline: v.tagline.trim(),
    description: v.description.trim(),
    location: { city: v.city.trim(), country: v.country.trim(), countryCode: v.countryCode.trim().toUpperCase(), timezone: v.timezone.trim() },
    url: v.url.trim().replace(/\/+$/, ''),
    twitterHandle: v.twitterHandle.trim() && !v.twitterHandle.startsWith('@') ? `@${v.twitterHandle.trim()}` : v.twitterHandle.trim(),
    social: Object.fromEntries(SOCIAL.map(([k]) => [k, v[`social_${k}`].trim()])),
  },
});

export default function IdentityStep({ state, onState }) {
  const form = useConfigForm(state, onState, pick, toRequests);
  const { values: v, set } = form;
  const draft = state.draft?.identity;
  const urlCheck = checkSiteUrl(v.url.replace(/\/+$/, ''));
  const badSocial = (url) => url && (!/^https:\/\//.test(url) ? 'Use the full https:// link.' : url.includes('your-handle') ? 'Replace your-handle with yours, or clear it.' : '');
  const input = (key, props = {}) => <TextInput value={v[key]} onChange={(e) => set(key, e.target.value)} {...props} />;

  function fillFromDraft() {
    form.setValues((cur) => ({
      ...cur,
      ...Object.fromEntries(['name', 'shortName', 'initial', 'role', 'tagline', 'description'].filter((k) => draft[k]).map((k) => [k, draft[k]])),
      ...(draft.location?.city ? { city: draft.location.city, country: draft.location.country || '', countryCode: draft.location.countryCode || '', timezone: draft.location.timezone || '' } : {}),
      ...Object.fromEntries(SOCIAL.filter(([k]) => draft.social?.[k]).map(([k]) => [`social_${k}`, draft.social[k]])),
    }));
  }

  return (
    <div className="space-y-6">
      <Card
        title="Who you are"
        description="Used in the header, page titles, search results, social previews and structured data."
        actions={draft?.name ? <button type="button" onClick={fillFromDraft} className="text-sm font-bold text-coral underline underline-offset-2">Fill from AI draft</button> : null}
      >
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Full name" error={!v.name.trim() ? 'Required.' : v.name === 'Avery Quinn' ? 'This is the demo name.' : ''}>{input('name', { autoComplete: 'name' })}</Field>
          <Field label="Role" hint="e.g. Product Manager, Staff Engineer, Product Designer">{input('role')}</Field>
          <Field label="Short name" hint="Shown in the header logo. Defaults to your first name.">{input('shortName')}</Field>
          <Field label="Initial" hint="One letter, for the favicon and author avatar.">{input('initial', { maxLength: 1 })}</Field>
        </div>
        <div className="grid gap-4 mt-4">
          <Field label="Tagline" hint="One line. Appears in the footer and the home page title.">{input('tagline')}</Field>
          <Field label="Site description" hint={`${v.description.length}/160 characters. Your default search-result and social-preview text.`} warning={v.description.length > 160 ? `${v.description.length}/160: search engines cut this off.` : ''}>
            <TextArea value={v.description} onChange={(e) => set('description', e.target.value)} rows={3} />
          </Field>
        </div>
      </Card>

      <Card title="Where" description="Shown on the Contact page.">
        <div className="grid md:grid-cols-4 gap-4">
          <Field label="City">{input('city')}</Field>
          <Field label="Country">{input('country')}</Field>
          <Field label="Country code" hint="2 letters, e.g. US">{input('countryCode', { maxLength: 2 })}</Field>
          <Field label="Timezone" hint="e.g. IST (UTC+5:30)">{input('timezone')}</Field>
        </div>
      </Card>

      <Card title="Your domain" description="The production address. Canonical URLs, the sitemap, RSS and OG images are built from it.">
        <Field label="Site URL" error={!urlCheck.ok ? urlCheck.message : ''} hint="e.g. https://www.yourname.com (no trailing slash)">
          {input('url', { inputMode: 'url', placeholder: 'https://www.yourname.com' })}
        </Field>
      </Card>

      <Card title="Social profiles" description="Leave any you don't use empty and it disappears from the site.">
        <div className="grid md:grid-cols-2 gap-4">
          {SOCIAL.map(([k, label, ph]) => (
            <Field key={k} label={label} optional error={badSocial(v[`social_${k}`])}>{input(`social_${k}`, { inputMode: 'url', placeholder: ph })}</Field>
          ))}
          <Field label="X handle for link previews" optional hint="e.g. @yourhandle. Used for the twitter:site tag.">{input('twitterHandle')}</Field>
        </div>
      </Card>

      <SaveBar {...form} onSave={form.save} onReset={form.reset} />
    </div>
  );
}
