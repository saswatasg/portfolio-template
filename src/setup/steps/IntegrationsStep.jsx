import { useConfigForm } from '../useConfigForm';
import { Card, Field, TextInput, SecretInput, SaveBar, ExternalLink } from '../ui';

const pick = (c, env) => ({
  gtmId: c.analytics?.gtmId || '',
  ga4Id: c.analytics?.ga4Id || '',
  newsletter: Boolean(c.features?.newsletter),
  statusBanner: Boolean(c.features?.statusBanner),
  roadmap: Boolean(c.features?.roadmap),
  supabaseUrl: env.SUPABASE_URL?.value || '',
  supabaseKey: '',
  storeMessages: Boolean(env.VITE_SUPABASE_URL?.set),
  indexNowKey: '',
});

const toRequests = (v) => {
  const env = {};
  if (v.newsletter || v.storeMessages) {
    env.SUPABASE_URL = v.supabaseUrl.trim();
    if (v.supabaseKey.trim()) env.SUPABASE_ANON_KEY = v.supabaseKey.trim();
  }
  if (v.storeMessages) {
    env.VITE_SUPABASE_URL = v.supabaseUrl.trim();
    if (v.supabaseKey.trim()) env.VITE_SUPABASE_ANON_KEY = v.supabaseKey.trim();
  }
  if (v.indexNowKey.trim()) env.INDEXNOW_KEY = v.indexNowKey.trim();
  return {
    env,
    patch: {
      analytics: { gtmId: v.gtmId.trim(), ga4Id: v.ga4Id.trim() },
      features: { newsletter: v.newsletter, statusBanner: v.statusBanner, roadmap: v.roadmap },
    },
  };
};

export default function IntegrationsStep({ state, onState }) {
  const form = useConfigForm(state, onState, pick, toRequests);
  const { values: v, set } = form;
  const input = (key, props = {}) => <TextInput value={v[key]} onChange={(e) => set(key, e.target.value)} {...props} />;
  const toggle = (key, label, hint) => (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" checked={v[key]} onChange={(e) => set(key, e.target.checked)} className="w-4 h-4 mt-0.5" />
      <span><b className="text-ink">{label}</b><br /><span className="text-ink/60 text-xs">{hint}</span></span>
    </label>
  );
  const supabaseNeeded = v.newsletter || v.storeMessages;
  const indexNowSaved = state.env.INDEXNOW_KEY?.set;

  return (
    <div className="space-y-6">
      <Card title="Analytics" description="Nothing is tracked until you add an ID. Use one or the other: GTM if you manage tags there, GA4 for plain Google Analytics.">
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Google Tag Manager ID" optional error={v.gtmId && !/^GTM-[A-Z0-9]+$/.test(v.gtmId) ? 'Looks like GTM-XXXXXXX.' : ''}>{input('gtmId', { placeholder: 'GTM-XXXXXXX' })}</Field>
          <Field label="GA4 measurement ID" optional error={v.ga4Id && !/^G-[A-Z0-9]+$/.test(v.ga4Id) ? 'Looks like G-XXXXXXXXXX.' : ''}>{input('ga4Id', { placeholder: 'G-XXXXXXXXXX' })}</Field>
        </div>
      </Card>

      <Card title="Sections" description="Turn optional parts of the site on or off.">
        <div className="space-y-3">
          {toggle('statusBanner', 'Status banner', 'The dismissible "Currently: …" strip above the home hero. Text lives in src/content/profile.js.')}
          {toggle('roadmap', 'Roadmap page', 'A Now / Next / Later page at /roadmap.')}
          {toggle('newsletter', 'Newsletter sign-up on /blog', 'Stores emails in a Supabase table through api/subscribe.js.')}
          {toggle('storeMessages', 'Also store contact messages in Supabase', 'Keeps a copy of every contact-form message in a table, as well as emailing it.')}
        </div>
        {supabaseNeeded && (
          <div className="mt-4 grid md:grid-cols-2 gap-4 rounded-xl bg-canvas border-2 border-ink/10 p-4">
            <Field label="Supabase project URL" hint="Project Settings → API.">{input('supabaseUrl', { placeholder: 'https://xxxx.supabase.co' })}</Field>
            <Field label="Supabase anon key" hint="Public key; protect the tables with row-level security (see README).">
              <SecretInput saved={state.env.SUPABASE_ANON_KEY?.set} value={v.supabaseKey} onChange={(e) => set('supabaseKey', e.target.value)} />
            </Field>
            <p className="md:col-span-2 text-xs text-ink/60">New to Supabase? <ExternalLink href="https://supabase.com/dashboard">Create a free project</ExternalLink>, then run the SQL in the README to create the tables.</p>
          </div>
        )}
      </Card>

      <Card title="IndexNow" description="Optional. Tells Bing and others about new pages as soon as you deploy. Saving a key also creates public/<key>.txt, which proves you own the site.">
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[16rem]">
            <Field label="INDEXNOW_KEY" optional hint={indexNowSaved ? 'A key is saved.' : 'Any 8–128 letters, digits or dashes.'}>
              {input('indexNowKey', { placeholder: indexNowSaved ? 'Saved. Type to replace it.' : '' })}
            </Field>
          </div>
          <button type="button" className="mb-6 text-sm font-bold underline" onClick={() => set('indexNowKey', crypto.randomUUID().replace(/-/g, ''))}>Generate one</button>
        </div>
      </Card>

      <SaveBar {...form} onSave={form.save} onReset={form.reset} />
    </div>
  );
}
