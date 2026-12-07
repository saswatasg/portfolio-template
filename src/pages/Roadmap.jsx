import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';
import PageMeta from '@/components/PageMeta';
import { roadmap, roiCalculator as calc } from '@/content/roadmap';
import { Icon } from '@/lib/icons';
import { BLOCK_BG } from '@/lib/theme';

const money = (value) =>
  new Intl.NumberFormat(calc.locale, { style: 'currency', currency: calc.currency, maximumFractionDigits: 0 }).format(value);

function NumberField({ id, label, value, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="text-xs font-black tracking-widest text-ink/50">{label}</label>
      <input
        id={id}
        type="number"
        min="0"
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
        className="mt-1 w-full px-3 py-2 rounded-xl border-2 border-black bg-canvas font-bold"
      />
    </div>
  );
}

function RoiCalculator() {
  const [sessions, setSessions] = useState(calc.defaults.sessions);
  const [aov, setAov] = useState(calc.defaults.aov);
  const [abandonment, setAbandonment] = useState(calc.defaults.abandonment);
  const recoveredOrders = Math.round(sessions * (Math.min(abandonment, 100) / 100) * (calc.liftPercent / 100));
  const recoveredRevenue = recoveredOrders * aov;

  return (
    <div className="bg-white border-2 border-black rounded-2xl p-6" style={{ boxShadow: '6px 6px 0px 0px rgb(var(--c-ink))' }}>
      <h2 className="font-display font-black text-ink flex items-center gap-2"><Calculator className="w-5 h-5" /> {calc.title}</h2>
      <p className="text-sm text-ink/60 font-medium">{calc.subtitle}</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <NumberField id="roi-sessions" label="MONTHLY CHECKOUT SESSIONS" value={sessions} onChange={setSessions} />
        <NumberField id="roi-aov" label={`AVERAGE ORDER VALUE (${calc.currency})`} value={aov} onChange={setAov} />
        <NumberField id="roi-abandonment" label="ABANDONMENT %" value={abandonment} onChange={setAbandonment} />
      </div>
      <div className="mt-6 bg-ink text-white rounded-xl p-4 border-2 border-black" aria-live="polite">
        <p className="text-xs font-black tracking-widest text-white/60">RECOVERED PER MONTH AT −{calc.liftPercent}%</p>
        <p className="text-2xl font-black">
          {recoveredOrders.toLocaleString(calc.locale)} orders · {money(recoveredRevenue)}
        </p>
        <p className="text-xs font-bold text-white/60 mt-1">{calc.footnote}</p>
      </div>
    </div>
  );
}

export default function Roadmap() {
  return (
    <>
      <PageMeta />
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 pt-24 md:pt-28 pb-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h1 className="font-display font-black text-3xl md:text-4xl text-ink">{roadmap.title}</h1>
          <p className="text-sm font-medium text-ink/60 mt-2">
            {roadmap.subtitle} Updated {roadmap.updated}.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {roadmap.columns.map((col) => (
            <div key={col.title} className={`${BLOCK_BG[col.tone] || BLOCK_BG.white} border-2 border-black rounded-2xl p-6`} style={{ boxShadow: '6px 6px 0px 0px rgb(var(--c-ink))' }}>
              <h2 className="font-display font-black text-ink flex items-center gap-2"><Icon name={col.icon} className="w-5 h-5" />{col.title}</h2>
              <ul className="mt-3 space-y-2">
                {col.items.map((it) => (
                  <li key={it} className="text-sm font-bold text-ink/80 bg-white border-2 border-black rounded-xl px-3 py-2">{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <RoiCalculator />
        </div>

        {roadmap.changelog && (
          <div className="mt-8 bg-white border-2 border-black rounded-2xl p-6 text-center" style={{ boxShadow: '6px 6px 0px 0px rgb(var(--c-ink))' }}>
            <h2 className="font-display font-black text-ink">Changelog</h2>
            <p className="text-sm font-medium text-ink/60">{roadmap.changelog.text}</p>
            {roadmap.changelog.link && (
              <Link to={roadmap.changelog.link.to} className="inline-block mt-3 text-sm font-black text-coral underline">
                {roadmap.changelog.link.label}
              </Link>
            )}
          </div>
        )}
      </div>
    </>
  );
}
