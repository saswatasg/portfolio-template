import { Card, Btn, StatusDot, LEVEL_LABEL, Code } from '../ui';

export default function OverviewStep({ state, steps, goTo }) {
  const { items, missingRequired, missingRecommended } = state.checklist;
  const groups = ['required', 'recommended', 'optional'];
  const stepLabel = Object.fromEntries(steps.map((s) => [s.id, s.label]));

  return (
    <div className="space-y-6">
      <Card
        title="Make this portfolio yours"
        description={<>This page runs only on your machine during <Code>npm run dev</Code>. It edits <Code>site.config.js</Code>, <Code>src/content/</Code> and <Code>.env.local</Code> for you, and it is not part of the site you deploy.</>}
      >
        <div className="grid sm:grid-cols-3 gap-3 mb-5">
          <Stat value={missingRequired} label="needed before you launch" tone={missingRequired ? 'text-red-700' : 'text-emerald-700'} />
          <Stat value={missingRecommended} label="recommended" tone={missingRecommended ? 'text-amber-700' : 'text-emerald-700'} />
          <Stat value={items.filter((i) => i.done).length} label={`of ${items.length} done`} tone="text-ink" />
        </div>
        <ol className="text-sm text-ink/80 space-y-1 list-decimal list-inside mb-5">
          <li><b>Your data</b>: drop in your resume, LinkedIn export and notes, and let Claude Code or Codex draft every page.</li>
          <li><b>Identity</b> and <b>Contact</b>: your name, domain, email, booking link, photo and resume.</li>
          <li><b>Colours</b>: pick a palette so your site does not look like every other copy of this template.</li>
          <li><b>Integrations</b>: analytics and newsletter, if you want them.</li>
        </ol>
        <Btn variant="accent" onClick={() => goTo('content')}>Start with your data →</Btn>
      </Card>

      {groups.map((level) => {
        const list = items.filter((i) => i.level === level);
        if (!list.length) return null;
        return (
          <Card key={level} title={LEVEL_LABEL[level]}>
            <ul className="divide-y-2 divide-ink/10">
              {list.map((item) => (
                <li key={item.id} className="py-3 flex items-start gap-3">
                  <span className="mt-1.5"><StatusDot done={item.done} level={item.level} /></span>
                  <div className="flex-1 min-w-0">
                    <p className={`font-bold text-sm ${item.done ? 'text-ink/50 line-through decoration-2' : 'text-ink'}`}>{item.title}</p>
                    {!item.done && item.detail && <p className="text-xs text-ink/65 mt-0.5">{item.detail}</p>}
                  </div>
                  {!item.done && (
                    <button type="button" onClick={() => goTo(item.step)} className="shrink-0 text-xs font-bold text-coral underline underline-offset-2">
                      {stepLabel[item.step]} →
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        );
      })}

      <p className="text-xs text-ink/60">
        The same checklist prints in the terminal when you run <Code>npm run dev</Code>, and <Code>npm run setup:check</Code> prints it on demand.
      </p>
    </div>
  );
}

function Stat({ value, label, tone }) {
  return (
    <div className="rounded-xl border-2 border-ink/15 bg-canvas px-4 py-3">
      <p className={`font-display font-black text-3xl ${tone}`}>{value}</p>
      <p className="text-xs font-bold text-ink/60">{label}</p>
    </div>
  );
}
