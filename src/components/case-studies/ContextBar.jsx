import React from 'react';

const ContextBar = ({ company, period, tags = [], dark = false }) => {
  const faint = dark ? 'text-white/50' : 'text-ink/40';
  const fainter = dark ? 'text-white/40' : 'text-ink/30';
  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold border-2 ${dark ? 'bg-white text-ink border-white' : 'bg-ink text-white border-white/20'}`}>
        {company}
      </span>
      {period && <span className={`text-[10px] font-bold uppercase tracking-wider ${faint}`}>{period}</span>}
      {tags.map((tag, i) => (
        <span key={tag} className={`text-[10px] font-bold uppercase tracking-wider ${fainter}`}>
          {i > 0 && <span className="mx-1 opacity-60">·</span>}{tag}
        </span>
      ))}
    </div>
  );
};

export default ContextBar;
