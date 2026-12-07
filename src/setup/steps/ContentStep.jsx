import { useRef, useState } from 'react';
import { api, fileToBase64, formatBytes } from '../api';
import { Card, Btn, Field, TextInput, TextArea, Select, Notice, Code, ExternalLink } from '../ui';
import { cn } from '@/lib/utils';

const SECTIONS = [
  ['identity', 'Name, role and links'],
  ['caseStudies', 'Case studies'],
  ['projects', 'Companies, shipped work, side projects'],
  ['profile', 'Home and About pages'],
  ['experience', 'Experience page'],
  ['testimonials', 'Testimonials'],
  ['pages', 'Page descriptions and copy'],
];

const ACCEPT = '.pdf,.md,.markdown,.txt,.csv,.json,.html,.htm,.yaml,.yml,.tsv,.png,.jpg,.jpeg,.webp,.gif';

export default function ContentStep({ state, onState }) {
  return (
    <div className="space-y-6">
      <DataLake state={state} onState={onState} />
      <Generator state={state} onState={onState} />
      {state.draft && <DraftReview state={state} onState={onState} />}
      {state.hasBackup && !state.draft && <UndoCard onState={onState} />}
    </div>
  );
}

// ── 1. Data lake ─────────────────────────────────────────────────────────────

function DataLake({ state, onState }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState({ title: '', text: '' });

  async function upload(files) {
    setError('');
    for (const file of Array.from(files)) {
      if (file.size > 25 * 1024 * 1024) { setError(`${file.name} is over 25 MB. Export a smaller PDF or split it.`); continue; }
      setBusy(`Uploading ${file.name}…`);
      try {
        onState(await api('upload', { target: 'data-lake', name: file.name, data: await fileToBase64(file) }));
      } catch (e) {
        setError(`${file.name}: ${e.message}`);
      }
    }
    setBusy('');
  }

  async function saveNote() {
    setBusy('Saving note…');
    setError('');
    try {
      onState(await api('note', note));
      setNote({ title: '', text: '' });
    } catch (e) {
      setError(e.message);
    }
    setBusy('');
  }

  async function remove(name) {
    try { onState(await api('delete-file', { name })); } catch (e) { setError(e.message); }
  }

  return (
    <Card
      title="1. Add your material"
      description="Everything the AI may use to write your site: resume, LinkedIn profile PDF, performance reviews, project write-ups, recommendations, old portfolio pages. Files go to data-lake/, which is gitignored and never deployed."
    >
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); upload(e.dataTransfer.files); }}
        className={cn('rounded-xl border-2 border-dashed p-6 text-center transition-colors', over ? 'border-coral bg-blush' : 'border-ink/30 bg-canvas')}
      >
        <p className="font-bold text-ink">Drop files here</p>
        <p className="text-xs text-ink/60 mt-1">PDF, Markdown, text, CSV, JSON, HTML or images. Up to 25 MB each.</p>
        <Btn variant="outline" className="mt-3" onClick={() => input.current?.click()}>Choose files</Btn>
        <input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      </div>

      {busy && <p className="text-sm font-bold text-ink/70 mt-3" role="status">{busy}</p>}
      {error && <Notice tone="error" className="mt-3">{error}</Notice>}

      {state.dataLake.length > 0 && (
        <ul className="mt-4 divide-y-2 divide-ink/10 border-2 border-ink/15 rounded-xl">
          {state.dataLake.map((f) => (
            <li key={f.name} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="flex-1 min-w-0 truncate font-medium">{f.name}</span>
              {!f.supported && <span className="text-xs font-bold text-amber-800">skipped: unsupported type</span>}
              <span className="text-xs text-ink/50">{formatBytes(f.size)}</span>
              <button type="button" onClick={() => remove(f.name)} className="text-xs font-bold text-red-700 underline" aria-label={`Remove ${f.name}`}>Remove</button>
            </li>
          ))}
        </ul>
      )}

      <details className="mt-4 group">
        <summary className="cursor-pointer text-sm font-bold text-ink">Or paste notes instead</summary>
        <div className="mt-3 space-y-3">
          <Field label="Title" optional><TextInput value={note.title} onChange={(e) => setNote({ ...note, title: e.target.value })} placeholder="e.g. Checkout redesign, 2024" /></Field>
          <Field label="Notes" hint="Facts, numbers, what you did and what changed. The AI only uses what you give it.">
            <TextArea value={note.text} onChange={(e) => setNote({ ...note, text: e.target.value })} rows={6} />
          </Field>
          <Btn variant="outline" onClick={saveNote} disabled={!note.text.trim()}>Add note to data lake</Btn>
        </div>
      </details>
    </Card>
  );
}

// ── 2. Draft with your AI coding CLI ─────────────────────────────────────────

function Generator({ state, onState }) {
  const providerIds = Object.keys(state.providers);
  const preferred = sessionStorage.getItem('setup:provider');
  const firstInstalled = providerIds.find((id) => state.providers[id].installed) || providerIds[0];
  const [provider, setProvider] = useState(() => (preferred && state.providers[preferred] ? preferred : firstInstalled));
  const p = state.providers[provider];
  const [model, setModel] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const job = state.job;
  const running = job?.status === 'running';
  const usable = state.dataLake.filter((f) => f.supported).length;

  function choose(id) {
    setProvider(id);
    setModel('');
    sessionStorage.setItem('setup:provider', id);
  }

  async function recheck() {
    setBusy('detect');
    setError('');
    try { onState(await api('detect-cli', {})); } catch (e) { setError(e.message); }
    setBusy('');
  }

  async function generate() {
    setBusy('generate');
    setError('');
    try { onState(await api('generate', { provider, model })); } catch (e) { setError(e.message); }
    setBusy('');
  }

  return (
    <Card
      title="2. Let AI draft your pages"
      description="The wizard hands your files to the AI coding tool you already use, Claude Code or Codex, signed in with your own account. No API key needed. It drafts the case studies, experience, projects, Home and About copy, testimonials and SEO descriptions, using only facts from your files. It only reads; you review the draft before anything is written."
    >
      <div className="grid sm:grid-cols-2 gap-3 mb-4" role="radiogroup" aria-label="AI tool">
        {providerIds.map((id) => {
          const item = state.providers[id];
          const active = id === provider;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => choose(id)}
              className={cn('text-left rounded-xl border-2 p-4 transition-colors', active ? 'border-ink bg-blush shadow-[3px_3px_0_rgb(var(--c-ink))]' : 'border-ink/20 bg-white hover:border-ink/50')}
            >
              <p className="font-black text-ink">{item.label} <span className="font-medium text-ink/50 text-xs">by {item.vendor}</span></p>
              <p className={cn('text-xs mt-1 font-bold', item.installed ? 'text-emerald-700' : 'text-amber-800')}>
                {item.installed ? `Found: ${item.version}` : 'Not found on this computer'}
              </p>
            </button>
          );
        })}
      </div>

      {p.installed ? (
        <div className="grid md:grid-cols-2 gap-4">
          {p.models.length > 1 ? (
            <Field label="Model" optional hint={`Leave on default to use whatever your ${p.label} is set to.`}>
              <Select value={model} onChange={(e) => setModel(e.target.value)}>
                {p.models.map((m) => <option key={m || 'default'} value={m}>{m || `${p.label} default`}</option>)}
              </Select>
            </Field>
          ) : (
            <Field label="Model" optional hint={`Leave empty to use your ${p.label} default.`}>
              <TextInput value={model} onChange={(e) => setModel(e.target.value)} placeholder={`${p.label} default`} />
            </Field>
          )}
          <Notice tone="info" className="self-start">
            Not signed in yet? {p.signIn.replace(/`([^`]+)`/, '“$1”')} The draft uses your {p.label} plan or account.
          </Notice>
        </div>
      ) : (
        <div className="rounded-xl bg-canvas border-2 border-ink/10 p-4 space-y-2 text-sm">
          <p className="font-bold">Install {p.label}, then come back:</p>
          <ol className="list-decimal list-inside space-y-1 text-ink/80">
            <li>In a terminal: <Code>{p.install}</Code></li>
            <li>{p.signIn.split('`').map((part, i) => (i % 2 ? <Code key={i}>{part}</Code> : part))}</li>
            <li>Click <b>Check again</b>. More in the <ExternalLink href={p.docs}>{p.label} docs</ExternalLink>.</li>
          </ol>
          <Btn variant="outline" onClick={recheck} busy={busy === 'detect'}>Check again</Btn>
        </div>
      )}

      <div className="mt-6 pt-5 border-t-2 border-ink/10">
        <div className="flex flex-wrap items-center gap-3">
          <Btn variant="accent" onClick={generate} busy={busy === 'generate' || running} disabled={!usable || !p.installed || running}>
            {running ? 'Drafting…' : state.draft ? 'Draft again' : 'Draft my pages'}
          </Btn>
          <span className="text-xs text-ink/60">
            {!usable ? 'Add at least one file first.' : !p.installed ? `Install ${p.label} first.` : `${usable} file(s) go to ${p.label} (${p.vendor}). Takes a few minutes.`}
          </span>
        </div>

        {job && (
          <ul className="mt-4 grid sm:grid-cols-2 gap-2" aria-live="polite">
            {SECTIONS.map(([id, label]) => {
              const s = job.sections?.[id]?.status;
              return (
                <li key={id} className="flex items-center gap-2 text-sm">
                  <span aria-hidden="true" className={cn('w-4 text-center font-black', s === 'done' ? 'text-emerald-600' : s === 'error' ? 'text-red-600' : 'text-ink/40')}>
                    {s === 'done' ? '✓' : s === 'error' ? '✕' : s === 'running' ? <span className="inline-block w-3 h-3 rounded-full border-2 border-coral border-t-transparent animate-spin" /> : '·'}
                  </span>
                  <span className={s ? 'text-ink' : 'text-ink/50'}>{label}</span>
                </li>
              );
            })}
          </ul>
        )}
        {job?.status === 'error' && <Notice tone="error" className="mt-3">{job.error}</Notice>}
        {error && <Notice tone="error" className="mt-3">{error}</Notice>}
      </div>
    </Card>
  );
}

// ── 3. Review and apply ──────────────────────────────────────────────────────

function DraftReview({ state, onState }) {
  const d = state.draft;
  const [removePosts, setRemovePosts] = useState(true);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const demoPosts = state.facts.demoPosts?.length || 0;

  async function apply() {
    setBusy('apply');
    setError('');
    try {
      const next = await api('apply', { removeDemoPosts: removePosts });
      setResult(next.applied);
      onState(next);
    } catch (e) {
      setError(e.message);
    }
    setBusy('');
  }

  async function discard() {
    setBusy('discard');
    try { onState(await api('discard-draft', {})); } catch (e) { setError(e.message); }
    setBusy('');
  }

  const id = d.identity || {};
  const roles = d.experience?.roles || [];
  return (
    <Card
      title="3. Review the draft"
      description={`Written by ${state.providers[d.provider]?.label || d.provider}${d.model ? ` (${d.model})` : ''} on ${new Date(d.createdAt).toLocaleString()}. Read it like an editor: anything wrong or missing, fix in your files and generate again, or apply and edit the files in src/content/ afterwards.`}
    >
      {d.skipped?.length > 0 && <Notice tone="warning" className="mb-4">Skipped: {d.skipped.join(', ')}</Notice>}

      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <Summary title="You">
          <p className="font-black text-ink">{id.name || '—'}</p>
          <p>{id.role}</p>
          <p className="text-ink/70 mt-1">{id.tagline}</p>
          {id.location?.city && <p className="text-ink/60 text-xs mt-1">{id.location.city}, {id.location.country}</p>}
        </Summary>
        <Summary title={`Case studies (${d.caseStudies.length})`}>
          {d.caseStudies.length ? d.caseStudies.map((cs) => <p key={cs.slug}><b>{cs.company}</b>: {cs.title}</p>) : <p className="text-ink/60">None found in your files.</p>}
        </Summary>
        <Summary title={`Experience (${roles.length} roles)`}>
          {roles.map((r, i) => <p key={i}><b>{r.title}</b>, {r.company} <span className="text-ink/50">{r.period}</span></p>)}
        </Summary>
        <Summary title="Projects and testimonials">
          <p>{d.projects.companies?.length || 0} companies · {d.projects.productWork?.length || 0} shipped products · {d.projects.openSourceProjects?.length || 0} side projects</p>
          <p>{d.testimonials.length} testimonial(s)</p>
          {d.profile?.hero?.headline && <p className="mt-2 text-ink/70">Hero: “{d.profile.hero.headline}”</p>}
        </Summary>
      </div>

      <details className="mt-4">
        <summary className="cursor-pointer text-sm font-bold">See the full draft (JSON)</summary>
        <pre className="mt-2 max-h-96 overflow-auto rounded-xl bg-ink text-canvas text-xs p-4">{JSON.stringify(d, null, 2)}</pre>
      </details>

      <div className="mt-5 pt-5 border-t-2 border-ink/10 space-y-3">
        {demoPosts > 0 && (
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={removePosts} onChange={(e) => setRemovePosts(e.target.checked)} className="w-4 h-4 accent-[rgb(var(--c-coral))]" />
            Also delete the {demoPosts} demo blog post(s) in content/blog/
          </label>
        )}
        <p className="text-xs text-ink/60">
          Applying rewrites profile.js, experience.js, projects.js, caseStudies.js, testimonials.js, contact.js, seo.js and blog.js in src/content/, and fills your name, role, location and social links in site.config.js.
          It runs the content tests first and changes nothing if they fail. A backup goes to setup/.backups/ so you can undo.
        </p>
        <div className="flex flex-wrap gap-3">
          <Btn variant="accent" onClick={apply} busy={busy === 'apply'}>Apply to my site</Btn>
          <Btn variant="outline" onClick={discard} busy={busy === 'discard'}>Discard draft</Btn>
        </div>
        {error && <Notice tone="error">{error}</Notice>}
        {result && <Notice tone="success">Applied. Backup saved to {result.backup}.{result.removedPosts?.length ? ` Removed ${result.removedPosts.length} demo post(s).` : ''}</Notice>}
      </div>
    </Card>
  );
}

function Summary({ title, children }) {
  return (
    <div className="rounded-xl border-2 border-ink/15 p-4 space-y-1">
      <p className="text-xs font-black tracking-widest uppercase text-ink/60 mb-2">{title}</p>
      {children}
    </div>
  );
}

function UndoCard({ onState }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  async function undo() {
    setBusy(true);
    try { onState(await api('undo', {})); setMsg({ tone: 'success', text: 'Restored the files from before the last apply.' }); } catch (e) { setMsg({ tone: 'error', text: e.message }); }
    setBusy(false);
  }
  return (
    <Card title="Undo" description="Restore src/content/, site.config.js and any deleted demo posts to how they were before the last apply.">
      <Btn variant="danger" onClick={undo} busy={busy}>Undo last apply</Btn>
      {msg && <Notice tone={msg.tone} className="mt-3">{msg.text}</Notice>}
    </Card>
  );
}
