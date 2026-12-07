import React from 'react';
import { motion } from 'framer-motion';
import { trackEvent } from '@/utils/analytics';
import { Calendar, ArrowRight } from 'lucide-react';
import PageMeta from '@/components/PageMeta';
import { experiencePage, timeline, roles, earlierRoles } from '@/content/experience';
import { caseStudiesBySlug } from '@/content/caseStudies';
import { Icon } from '@/lib/icons';
import { rotatingCard } from '@/lib/theme';

const MetricTag = ({ children }) => (
  <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-ink text-white text-xs font-bold border-2 border-black mt-2">
    {children}
  </span>
);

const openCaseStudy = (slug) => window.dispatchEvent(new CustomEvent('openCaseStudyPopup', { detail: slug }));

const ExperienceCard = ({ role, index }) => {
  const card = rotatingCard(index);
  const caseStudies = (role.caseStudies || []).map((slug) => caseStudiesBySlug[slug]).filter(Boolean);
  return (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-80px' }}
    transition={{ duration: 0.4, delay: index * 0.08 }}
    className={`${card.bg} border-2 border-black rounded-2xl p-8 md:p-10 relative overflow-hidden group`}
    style={{ boxShadow: card.shadow }}
  >
    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-[0.03] transition-opacity duration-300 pointer-events-none" />
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
      <div className="flex items-center gap-2 text-sm font-bold text-ink/60">
        <Calendar className="w-4 h-4 text-ink" />
        <span>{role.period}</span>
      </div>
      {role.type && (
        <motion.span whileHover={{ scale: 1.05, rotate: [0, -2, 2, 0], transition: { duration: 0.15 } }} className="self-start sm:self-auto px-3 py-1 rounded-lg text-xs font-bold bg-white text-ink border-2 border-black cursor-default">
          {role.type}
        </motion.span>
      )}
    </div>

    <h2 className="text-xl md:text-2xl font-display font-black text-ink mb-1">
      {role.title}
    </h2>
    {role.company && (
      <h3 className="text-base font-display font-bold text-ink/60 mb-3">{role.company}</h3>
    )}

    {role.context && (
      <p className="text-sm text-ink/70 font-medium italic mb-4 border-l-2 border-ink pl-3">
        {role.context}
      </p>
    )}

    {role.tags && (
      <div className="flex flex-wrap gap-2 mb-6">
        {role.tags.map((tag, idx) => (
          <motion.span key={idx} whileHover={{ scale: 1.08, rotate: [0, -2, 2, 0], transition: { duration: 0.15 } }} className="px-2.5 py-1 rounded-lg text-xs font-bold bg-white text-ink border-2 border-black cursor-default">
            {tag}
          </motion.span>
        ))}
      </div>
    )}

    {role.achievements && role.achievements.length > 0 && (
      <div className="grid gap-3 grid-cols-1">
        {role.achievements.map((achievement, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.05 }}
            whileHover={{ x: 3, scale: 1.005, transition: { duration: 0.15 } }}
            className="flex items-start gap-3 p-4 rounded-xl bg-white border-2 border-black"
          >
            <div className="mt-0.5 text-ink flex-shrink-0 bg-canvas p-1.5 rounded-lg border-2 border-black">
              <Icon name={achievement.icon} className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-ink/80 leading-relaxed font-medium">{achievement.text}</p>
              {achievement.metric && (
                <MetricTag>{achievement.metric}</MetricTag>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    )}
    {caseStudies.length > 0 && (
      <div className="mt-4 pt-4 border-t-2 border-black/10">
        <p className="text-xs font-bold text-ink/40 uppercase tracking-widest mb-2">Related Case Studies</p>
        <div className="flex flex-wrap gap-2">
          {caseStudies.map((cs) => (
            <button key={cs.slug} onClick={() => { trackEvent('experience', 'case_study', cs.slug); openCaseStudy(cs.slug); }} className="text-xs font-bold bg-white text-ink px-2.5 py-1 rounded-lg border-2 border-black hover:bg-canvas transition-colors cursor-pointer">
              {cs.navLabel || cs.title}
            </button>
          ))}
        </div>
      </div>
    )}
  </motion.div>
  );
};


function Experience() {
  return (
    <>
      <PageMeta />
      <div className="max-w-[1200px] mx-auto px-4 md:px-6 pt-24 md:pt-32 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          whileHover={{ y: -2, transition: { duration: 0.2 } }}
          className="bg-white border-2 border-black rounded-2xl p-8 md:p-12 lg:p-14 mb-6"
          style={{ boxShadow: '10px 10px 0px 0px rgb(var(--c-coral))' }}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-lemon text-ink text-xs font-bold border-2 border-black mb-3">
            {experiencePage.eyebrow}
          </span>
          <h1 className="text-ink text-2xl md:text-3xl lg:text-4xl font-display font-black tracking-tight">
            {experiencePage.title}
          </h1>
          <p className="mt-2 text-sm md:text-base text-ink/70 font-medium max-w-2xl">
            {experiencePage.subtitle}
          </p>
        </motion.div>

        {/* TIMELINE */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white border-2 border-black rounded-2xl p-8 md:p-12 mb-6 relative overflow-hidden"
          style={{ boxShadow: '8px 8px 0px 0px rgb(var(--c-ink))' }}
        >
          <div className="absolute -top-4 -right-4 w-10 h-10 bg-coral border-2 border-black rounded-lg rotate-12 hidden md:block" />
          <div className="absolute bottom-6 left-6 w-6 h-6 bg-lemon border-2 border-black rounded-lg -rotate-6 hidden md:block" />

          <div className="flex items-center gap-2 mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-purple/20 text-purple text-xs font-bold border-2 border-black">
              The Story So Far
            </span>
          </div>

          <div className="relative">
            {/* Vertical line */}
            <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-ink/10 hidden md:block" />

            <div className="space-y-6 md:space-y-0">
              {timeline.map((milestone, i) => (
                <motion.div
                  key={`${milestone.year}-${milestone.title}`}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.3 }}
                  className="relative md:pl-10 pb-6 md:pb-4 last:pb-0"
                >
                  {/* Dot on timeline */}
                  <div className="hidden md:flex absolute left-[4px] top-1 w-4 h-4 rounded-full bg-white border-2 border-ink items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-ink" />
                  </div>

                  <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-4">
                    <span className="text-[10px] font-black text-ink/30 uppercase tracking-widest md:w-16 flex-shrink-0">{milestone.year}</span>
                    <div className="flex-1">
                      <div className="flex flex-col md:flex-row md:items-center gap-1 md:gap-2">
                        <h3 className="text-sm font-black text-ink">{milestone.title}</h3>
                        <span className="text-xs font-bold text-ink/50">{milestone.company}</span>
                      </div>
                      <p className="text-xs text-ink/60 font-medium mt-0.5">{milestone.desc}</p>
                    </div>
                    {i < timeline.length - 1 && (
                      <motion.div
                        className="hidden md:block text-ink/20 ml-auto"
                        animate={{ x: [0, 4, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </motion.div>
                    )}
                  </div>

                  {/* Mobile separator */}
                  {i < timeline.length - 1 && <div className="md:hidden mt-2 h-px bg-ink/10" />}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        <div className="space-y-5">
          {roles.map((role, index) => (
            <ExperienceCard key={`${role.company}-${role.title}`} role={role} index={index} />
          ))}
        </div>

        {earlierRoles.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center gap-3 mb-6">
              <span className="h-px flex-1 bg-ink/10" />
              <span className="text-xs font-bold text-ink/40 uppercase tracking-widest">Earlier Experience</span>
              <span className="h-px flex-1 bg-ink/10" />
            </div>
            <div className="space-y-5">
              {earlierRoles.map((role, index) => (
                <ExperienceCard key={`${role.company}-${role.title}`} role={role} index={index + roles.length} />
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Experience;
