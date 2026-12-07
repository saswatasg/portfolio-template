import React, { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { howIWork } from '@/content/profile';
import { Icon } from '@/lib/icons';
import { rotatingCard } from '@/lib/theme';

const SkillCard = ({ skill, index }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  const style = rotatingCard(index);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      whileHover={{ y: -4, scale: 1.02, rotate: 0.3, transition: { duration: 0.2 } }}
      whileTap={{ scale: 0.98 }}
      className={`${style.bg} border-2 border-black rounded-2xl p-6 md:p-8`}
      style={{ boxShadow: style.shadow }}
    >
      <div className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-ink mb-4 border-2 border-black">
        <Icon name={skill.icon} className="w-6 h-6" />
      </div>
      <h3 className="text-base font-display font-black text-ink mb-2">{skill.title}</h3>
      <p className="text-sm text-ink/70 leading-relaxed font-medium">{skill.description}</p>
    </motion.div>
  );
};

const WhatIDoSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <section id="work-section" className="w-full pt-14 md:pt-18">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        <motion.div
          ref={ref}
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="bg-white border-2 border-black rounded-2xl p-8 md:p-12 lg:p-14"
          style={{ boxShadow: '10px 10px 0px 0px rgb(var(--c-ink))' }}
        >
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-coral text-ink text-xs font-bold border-2 border-black mb-3">
              {howIWork.eyebrow}
            </span>
            <h2 className="text-ink text-2xl md:text-3xl lg:text-4xl font-display font-black tracking-tight">
              {howIWork.title} {howIWork.titleMuted && <span className="text-ink/40">{howIWork.titleMuted}</span>}
            </h2>
            <p className="mt-2 text-sm md:text-base text-ink/70 max-w-2xl mx-auto font-medium">
              {howIWork.subtitle}
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {howIWork.skills.map((skill, index) => (
              <SkillCard key={skill.title} skill={skill} index={index} />
            ))}
          </div>

          {howIWork.cta && <div className="text-center mt-8">
            <div className="relative inline-flex group">
              <div className="absolute inset-0 rounded-lg border-2 border-black bg-coral translate-x-[3px] translate-y-[3px]" />
              <Link
                to={howIWork.cta.to}
                className="relative z-10 bg-ink text-white rounded-lg border-2 border-black px-5 py-2.5 text-sm font-bold inline-flex items-center gap-2 transition-transform duration-150 group-hover:translate-x-[3px] group-hover:translate-y-[3px]"
              >
                {howIWork.cta.label} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>}
        </motion.div>
      </div>
    </section>
  );
};

export default WhatIDoSection;
