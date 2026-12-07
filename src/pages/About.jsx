import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { GraduationCap, FileText, Trophy, ShieldCheck } from 'lucide-react';
import PageMeta from '@/components/PageMeta';
import site from '@site';
import { about } from '@/content/profile';
import { Icon } from '@/lib/icons';
import { BLOCK_BG, rotatingCard } from '@/lib/theme';
import { trackEvent } from '@/utils/analytics';

const reveal = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
};

const SectionTitle = ({ children }) => (
  <h2 className="text-sm font-bold text-ink/60 uppercase tracking-wider mb-3">{children}</h2>
);

const IconBadge = ({ children }) => (
  <span className="w-8 h-8 rounded-lg bg-white border-2 border-black flex items-center justify-center mb-4">{children}</span>
);

const ListCard = ({ title, icon, tone, items }) => (
  <motion.div
    whileHover={{ y: -4, transition: { duration: 0.2 } }}
    className={`${BLOCK_BG[tone]} border-2 border-black rounded-2xl p-6 md:p-8`}
    style={{ boxShadow: '6px 6px 0px 0px rgb(var(--c-ink))' }}
  >
    <IconBadge>{icon}</IconBadge>
    <h3 className="font-display font-black text-base md:text-lg text-ink">{title}</h3>
    <ul className="mt-3 space-y-2 text-sm font-medium text-ink/70">
      {items.map((item) => (
        <li key={item.text} className="flex items-start gap-2">
          <Icon name={item.icon} className="w-4 h-4 mt-0.5 flex-shrink-0 text-ink" />
          {item.text}
        </li>
      ))}
    </ul>
  </motion.div>
);

function About() {
  const headerRef = useRef(null);
  const headerInView = useInView(headerRef, { once: true });
  const openCaseStudy = (slug) => window.dispatchEvent(new CustomEvent('openCaseStudyPopup', { detail: slug }));

  return (
    <>
      <PageMeta />
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 pt-24 md:pt-32 pb-16">
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 20 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -2, transition: { duration: 0.2 } }}
          className="bg-white border-2 border-black rounded-2xl p-8 md:p-12 lg:p-14"
          style={{ boxShadow: '10px 10px 0px 0px rgb(var(--c-coral))' }}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-lemon text-ink text-xs font-bold border-2 border-black mb-3">
            {about.eyebrow}
          </span>
          <h1 className="text-ink text-2xl md:text-3xl lg:text-4xl font-display font-black tracking-tight">{about.title}</h1>
          <p className="mt-3 text-sm md:text-base text-ink/70 font-medium max-w-2xl">{about.subtitle}</p>
        </motion.div>

        {/* Quick facts */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
          {about.quickFacts.map((fact, i) => {
            const c = rotatingCard(i);
            return (
              <motion.div
                key={fact.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -3, scale: 1.03, rotate: 0.3, transition: { duration: 0.2 } }}
                className={`${c.bg} border-2 border-black rounded-2xl p-6 text-center`}
                style={{ boxShadow: c.shadow }}
              >
                <div className="flex justify-center mb-2 text-ink"><Icon name={fact.icon} className="w-5 h-5" /></div>
                <span className="text-xl font-black font-display text-ink block">{fact.value}</span>
                <span className="text-xs font-bold text-ink/60">{fact.label}</span>
              </motion.div>
            );
          })}
        </div>

        {/* Story */}
        <motion.div {...reveal} className="mt-6">
          <div className="bg-white border-2 border-black rounded-2xl p-8 md:p-12 lg:p-14" style={{ boxShadow: '10px 10px 0px 0px rgb(var(--c-ink))' }}>
            <p className="text-base md:text-lg font-black text-ink font-display tracking-tight mb-6">{about.storyLead}</p>

            <div className="space-y-5">
              {about.story.map((paragraph, i) => (
                <p key={i} className="text-sm md:text-base text-ink/70 leading-relaxed font-medium">{paragraph}</p>
              ))}

              {about.storyLinks?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-5">
                  {about.storyLinks.map((link) => (
                    <button
                      key={link.slug}
                      onClick={() => { trackEvent('about', 'case_study_tag', link.slug); openCaseStudy(link.slug); }}
                      className={`text-xs font-bold ${BLOCK_BG[link.theme] || BLOCK_BG.white} text-ink px-3 py-1.5 rounded-lg border-2 border-black hover:bg-white transition-colors cursor-pointer`}
                    >
                      {link.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {about.beyondWork && (
              <div className="mt-8 bg-blush border-2 border-black rounded-xl p-5">
                <h2 className="text-xs font-bold text-ink/60 uppercase tracking-wider mb-2">Beyond Work</h2>
                <p className="text-sm font-medium text-ink/70 leading-relaxed">{about.beyondWork}</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Education */}
        {about.education?.length > 0 && (
          <motion.div {...reveal} className="mt-6">
            <SectionTitle>Education</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              {about.education.map((ed) => (
                <motion.div
                  key={ed.school}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                  className={`${BLOCK_BG[ed.theme] || BLOCK_BG.white} border-2 border-black rounded-2xl p-6 md:p-8`}
                  style={{ boxShadow: '6px 6px 0px 0px rgb(var(--c-ink))' }}
                >
                  <IconBadge><GraduationCap className="w-4 h-4 text-ink" /></IconBadge>
                  <h3 className="font-display font-black text-base md:text-lg text-ink">{ed.school}</h3>
                  <p className="text-sm font-bold text-ink/80 mt-1">{ed.degree}</p>
                  <p className="text-xs font-bold text-ink/50 mt-1">{ed.period}</p>
                  {ed.badge && (
                    <span className="px-2.5 py-1 rounded-lg bg-ink text-white text-xs font-bold border-2 border-black mt-3 inline-block">{ed.badge}</span>
                  )}
                  {ed.note && <p className="text-xs text-ink/60 mt-2">{ed.note}</p>}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Achievements & certifications */}
        {(about.achievements?.length > 0 || about.certifications?.length > 0) && (
          <motion.div {...reveal} className="mt-6">
            <SectionTitle>Achievements & Certifications</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
              {about.achievements?.length > 0 && (
                <ListCard title="Achievements" tone="sky" icon={<Trophy className="w-4 h-4 text-ink" />} items={about.achievements} />
              )}
              {about.certifications?.length > 0 && (
                <ListCard title="Certifications" tone="mint" icon={<ShieldCheck className="w-4 h-4 text-ink" />} items={about.certifications} />
              )}
            </div>
          </motion.div>
        )}

        {/* Skills */}
        {about.skills?.length > 0 && (
          <motion.div {...reveal} className="mt-6">
            <div className="bg-white border-2 border-black rounded-2xl p-6 md:p-8" style={{ boxShadow: '6px 6px 0px 0px rgb(var(--c-pop-purple))' }}>
              <h2 className="text-xs font-bold text-ink/60 uppercase tracking-wider mb-3">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {about.skills.map((skill) => (
                  <span key={skill} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-canvas text-ink border-2 border-black">{skill}</span>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {site.resumeUrl && (
          <div className="mt-6 flex justify-center">
            <div className="relative inline-flex group">
              <div className="absolute inset-0 rounded-lg border-2 border-black bg-purple translate-x-[3px] translate-y-[3px]" />
              <a
                href={site.resumeUrl}
                onClick={() => trackEvent('about', 'download_resume')}
                className="relative z-10 bg-white text-ink rounded-lg border-2 border-black px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 transition-transform duration-150 group-hover:translate-x-[3px] group-hover:translate-y-[3px]"
              >
                <FileText className="w-4 h-4" />
                Download Resume
              </a>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default About;
