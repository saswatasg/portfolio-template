import { Card, Code, Notice, StatusDot, ExternalLink } from '../ui';

// Keys the deployed site needs at runtime. The AI keys are only for this wizard.
const DEPLOY_ENV = ['RESEND_API_KEY', 'CONTACT_FROM_EMAIL', 'CONTACT_TO_EMAIL', 'VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY', 'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'INDEXNOW_KEY'];

export default function FinishStep({ state, goTo }) {
  const open = state.checklist.items.filter((i) => !i.done && i.level !== 'optional');
  const deployEnv = DEPLOY_ENV.filter((k) => state.env[k]?.set);

  return (
    <div className="space-y-6">
      <Card title={open.length ? 'Almost there' : 'Ready to launch'}>
        {open.length ? (
          <ul className="space-y-2">
            {open.map((i) => (
              <li key={i.id} className="flex items-center gap-3 text-sm">
                <StatusDot done={false} level={i.level} />
                <span className="flex-1">{i.title}</span>
                <button type="button" onClick={() => goTo(i.step)} className="text-xs font-bold text-coral underline">Fix →</button>
              </li>
            ))}
          </ul>
        ) : (
          <Notice tone="success">Everything needed and recommended is done.</Notice>
        )}
      </Card>

      <Card title="Check it, then ship it">
        <ol className="list-decimal list-inside space-y-3 text-sm text-ink/85">
          <li><a href="/" target="_blank" rel="noreferrer" className="font-bold text-coral underline">Open your site</a> and click through every page.</li>
          <li>Run <Code>npm run build</Code>. It checks your content, prerenders every page and warns about anything still missing.</li>
          <li>Commit and push. <b>data-lake/</b>, <b>.env.local</b> and the wizard's backups are gitignored, so your raw files and keys stay on this machine.</li>
          <li>
            Import the repository on <ExternalLink href="https://vercel.com/new">Vercel</ExternalLink> (or any host that runs the functions in <Code>api/</Code>).
            {deployEnv.length > 0 && (
              <> Then add these under <b>Settings → Environment Variables</b>, with the values from your <Code>.env.local</Code>:
                <span className="flex flex-wrap gap-2 mt-2">{deployEnv.map((k) => <Code key={k}>{k}</Code>)}</span>
              </>
            )}
          </li>
          <li>Point your domain at the host, and make sure it matches the Site URL in Identity.</li>
        </ol>
        <p className="text-xs text-ink/60 mt-4">
          Re-open this wizard any time with <Code>npm run setup</Code>. To stop it opening on its own, finish the needed items or start the dev server with <Code>SETUP_OPEN=false</Code>.
        </p>
      </Card>

      {!state.config.theme?.palette && (
        <Notice tone="warning">You have not picked a colour scheme yet. <button type="button" className="font-bold underline" onClick={() => goTo('colors')}>Choose one</button></Notice>
      )}
    </div>
  );
}
