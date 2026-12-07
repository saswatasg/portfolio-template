/**
 * One page renders every case study. Content: src/content/caseStudies.js.
 */
import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import PageMeta from '@/components/PageMeta';
import { containerVariants, itemVariants } from '@/components/case-studies/animations';
import ContextBar from '@/components/case-studies/ContextBar';
import Blocks from '@/components/case-studies/Blocks';
import BottomNav from '@/components/case-studies/BottomNav';
import NotFound from '@/pages/NotFound';
import { caseStudiesBySlug } from '@/content/caseStudies';
import { postsBySlug } from '@/lib/blog';
import { cardTheme } from '@/lib/theme';

const CaseStudy = () => {
  const { slug } = useParams();
  const cs = caseStudiesBySlug[slug];
  if (!cs) return <NotFound />;

  const { page } = cs;
  const theme = cardTheme(cs.theme, cs.shadow);
  const related = page.relatedPost && postsBySlug[page.relatedPost.slug];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-[1200px] mx-auto px-4 md:px-6 pt-24 md:pt-32 pb-16"
    >
      <PageMeta title={page.seoTitle} description={page.seoDescription} article />

      <Link to="/work" className="inline-flex items-center gap-1.5 text-sm font-bold text-ink/50 hover:text-ink mb-8 transition-colors group">
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        Back to all case studies
      </Link>

      {/* Hero */}
      <motion.header
        variants={itemVariants}
        className={`${theme.bg} border-2 border-black rounded-2xl p-8 md:p-16`}
        style={{ boxShadow: `12px 12px 0px 0px ${theme.shadowColor}` }}
      >
        <ContextBar company={cs.company} period={page.period} tags={page.contextTags} dark={theme.dark} />
        <h1 className={`font-display font-black text-3xl md:text-6xl leading-tight ${theme.text}`}>{page.headline}</h1>
        {page.subhead && <p className={`text-lg md:text-xl font-medium mt-4 max-w-4xl ${theme.muted}`}>{page.subhead}</p>}
        {page.metrics?.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {page.metrics.map((m) => (
              <div key={m.label} className={`${theme.accent} border border-ink/20 rounded-xl p-4`}>
                <div className={`font-display font-black text-2xl md:text-3xl ${theme.text}`}>{m.value}</div>
                <p className={`text-xs font-bold mt-1 ${theme.text} opacity-80`}>{m.label}</p>
                {m.sub && <p className={`text-[10px] mt-0.5 ${theme.muted}`}>{m.sub}</p>}
              </div>
            ))}
          </div>
        )}
      </motion.header>

      {page.facts?.length > 0 && (
        <motion.div variants={itemVariants} className="mt-6 bg-white border-2 border-black rounded-xl p-4 flex flex-col md:flex-row gap-4 text-sm font-medium text-ink/70">
          {page.facts.map((fact, i) => (
            <React.Fragment key={fact}>
              {i > 0 && <span className="hidden md:block" aria-hidden="true">|</span>}
              <span>{fact}</span>
            </React.Fragment>
          ))}
        </motion.div>
      )}

      {page.sections.map((section) => (
        <section key={section.label} className="mt-8">
          <h2 className="text-xs font-black text-ink/40 uppercase tracking-widest mb-4">{section.label}</h2>
          <Blocks blocks={section.blocks} />
        </section>
      ))}

      {related && (
        <motion.div variants={itemVariants} className="mt-8 bg-ink text-white border-2 border-black rounded-2xl p-7">
          <p className="text-xs font-black text-lemon uppercase tracking-widest mb-2">Read the full breakdown</p>
          <p className="text-lg font-display font-black leading-snug">{page.relatedPost.teaser || related.title}</p>
          <Link
            to={`/blog/${related.slug}`}
            className="inline-flex items-center gap-1.5 mt-4 px-4 py-2 rounded-lg bg-lemon text-ink text-sm font-black border-2 border-white hover:bg-white transition-colors"
          >
            Read the blog post
            <ArrowRight className="w-4 h-4" />
          </Link>
        </motion.div>
      )}

      <BottomNav slug={cs.slug} />
    </motion.div>
  );
};

export default CaseStudy;
