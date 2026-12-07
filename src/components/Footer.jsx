import React from 'react';
import { Link } from 'react-router-dom';
import site from '@site';
import { footerPages, footerBlurb } from '@/content/navigation';
import { socialLinks } from '@/lib/social';
import { trackEvent } from '@/utils/analytics';

const linkClass = 'text-sm text-white/60 hover:text-white font-medium transition-colors';

const Column = ({ title, children }) => (
  <div>
    <h4 className="text-sm font-display font-bold text-white mb-3 border-b-2 border-white/20 pb-1">{title}</h4>
    <ul className="space-y-2">{children}</ul>
  </div>
);

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-ink text-white mt-auto border-t-4 border-coral">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-10">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="font-display font-black text-xl tracking-tight text-white bg-coral px-2 py-0.5 rounded-lg border-2 border-white inline-block -rotate-1 hover:scale-105 hover:-rotate-2 transition-all duration-200">
              {site.shortName}
            </Link>
            <p className="text-sm text-white/60 font-medium mt-2 max-w-[220px]">{footerBlurb}</p>
          </div>

          <Column title="Pages">
            {footerPages.map((link) => (
              <li key={link.to}>
                <Link to={link.to} onClick={() => trackEvent('footer', 'page_link', link.label)} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
          </Column>

          <Column title="Connect">
            {socialLinks.map((link) => (
              <li key={link.key}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('footer', 'connect_link', link.label)} className={linkClass}>
                  {link.label}
                </a>
              </li>
            ))}
            {site.whatsapp && (
              <li>
                <button onClick={() => { trackEvent('footer', 'whatsapp'); window.dispatchEvent(new CustomEvent('openWhatsApp')); }} className={linkClass}>
                  WhatsApp
                </button>
              </li>
            )}
          </Column>

          <Column title="Resources">
            {site.resumeUrl && (
              <li>
                <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('footer', 'resource_link', 'Resume')} className={linkClass}>
                  Resume
                </a>
              </li>
            )}
            {site.email && (
              <li>
                <a href={`mailto:${site.email}`} onClick={() => trackEvent('footer', 'resource_link', 'Email')} className={`${linkClass} break-all`}>
                  {site.email}
                </a>
              </li>
            )}
            <li>
              <a href="/feed.xml" className={linkClass}>RSS feed</a>
            </li>
          </Column>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t-2 border-white/10">
          <p className="text-xs font-bold text-white/40">
            © {currentYear} {site.name}. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            {socialLinks.map((social) => (
              <a
                key={social.key}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('footer', 'social_icon', social.label)}
                aria-label={`${social.label} profile`}
                className="text-white/40 hover:text-coral transition-colors border-2 border-transparent hover:border-coral rounded-lg p-1.5"
              >
                <social.icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
