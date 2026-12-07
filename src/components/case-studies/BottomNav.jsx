import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { itemVariants } from './animations';
import caseStudies from '@/content/caseStudies';

const shortLabel = (cs) => cs.navLabel || cs.title.split(':')[0];

/** Previous / next links, following the order of src/content/caseStudies.js. */
const BottomNav = ({ slug }) => {
  const i = caseStudies.findIndex((cs) => cs.slug === slug);
  const prev = i > 0 ? caseStudies[i - 1] : null;
  const next = i >= 0 && i < caseStudies.length - 1 ? caseStudies[i + 1] : null;
  const linkClass = 'inline-flex items-center gap-1.5 text-sm font-bold text-ink/50 hover:text-ink transition-colors group';

  return (
    <motion.nav variants={itemVariants} aria-label="Case studies" className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4">
      {prev ? (
        <Link to={`/case-studies/${prev.slug}`} className={linkClass}>
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          {shortLabel(prev)}
        </Link>
      ) : <div />}
      <Link to="/work" className={linkClass}>All Case Studies</Link>
      {next ? (
        <Link to={`/case-studies/${next.slug}`} className={linkClass}>
          {shortLabel(next)}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      ) : <div />}
    </motion.nav>
  );
};

export default BottomNav;
