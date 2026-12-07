import React from 'react';
import site from '@site';
import { authorBio } from '@/content/blog';
import { socialLinks } from '@/lib/social';

/** Author card shown at the end of every post. Bio text lives in src/content/blog.js. */
const AuthorBox = ({ compact = false }) => {
  const links = socialLinks.filter((s) => s.key === 'linkedin' || s.key === 'github');
  return (
    <div className="flex items-center gap-4 border-2 border-black rounded-2xl bg-canvas p-4 md:p-5 my-8">
      <div className="w-12 h-12 md:w-14 md:h-14 shrink-0 rounded-xl bg-coral border-2 border-black flex items-center justify-center font-display font-black text-white text-xl" aria-hidden="true">
        {site.initial}
      </div>
      <div className="min-w-0">
        <p className="font-display font-black text-ink text-sm md:text-base">{site.name}</p>
        <p className="text-xs md:text-sm text-ink/60 font-medium leading-snug">{compact ? authorBio.short : authorBio.long}</p>
        {links.length > 0 && (
          <div className="flex items-center gap-3 mt-2">
            {links.map((link) => (
              <a key={link.key} href={link.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs font-bold text-purple hover:text-ink transition-colors">
                <link.icon className="w-3.5 h-3.5" /> {link.label}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuthorBox;
