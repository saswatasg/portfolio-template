import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Calendar, Star, FileText, Play, Pause } from 'lucide-react';
import { openScheduleBooking } from '@/utils/openCalendar';
import { trackEvent } from '@/utils/analytics';
import site from '@site';
import { hero, heroSlides } from '@/content/profile';
import { CARD_THEMES, TILE_TONES } from '@/lib/theme';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const childVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};

/** Slide layouts. Data comes from heroSlides in src/content/profile.js. */
const MetricSlide = ({ slide }) => (
  <div className="flex flex-col gap-3">
    <div className="bg-white border-2 border-black rounded-xl p-4 -rotate-[0.3deg] group-hover:rotate-0 transition-all duration-200">
      <div className="text-3xl md:text-4xl font-display font-black tracking-tighter text-ink">{slide.headline.value}</div>
      <p className="text-xs text-ink/60 font-bold mb-2">{slide.headline.label}</p>
      <div className="flex gap-1.5">
        {slide.breakdown.map((b) => (
          <motion.div key={b.label} whileHover={{ scale: 1.05 }} className={`flex-1 rounded-lg ${TILE_TONES[b.tone] || TILE_TONES.white} border border-black p-1.5 text-center`}>
            <div className="text-sm font-black text-ink">{b.value}</div>
            <p className="text-[9px] font-bold text-ink/60">{b.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      {slide.stats.map((g) => (
        <motion.div key={g.label} whileHover={{ scale: 1.05, backgroundColor: '#ffffff' }} className="bg-white border-2 border-black rounded-xl p-2.5">
          <div className="text-lg font-black text-ink">{g.value}</div>
          <p className="text-[10px] font-bold text-ink/60">{g.label}</p>
        </motion.div>
      ))}
    </div>
  </div>
);

const GridSlide = ({ slide }) => (
  <div className="flex flex-col gap-2.5">
    <div className="bg-white border-2 border-black rounded-xl p-3.5 transition-all duration-200 space-y-2.5">
      {slide.note && <p className="text-[10px] font-bold text-ink/50 uppercase tracking-wider text-center">{slide.note}</p>}
      <div className="grid grid-cols-2 gap-2">
        {slide.grid.map((g) => (
          <motion.div key={g.label} whileHover={{ scale: 1.03 }} className={`text-center rounded-lg ${TILE_TONES[g.tone] || TILE_TONES.white} border border-black p-2.5`}>
            <div className="text-xl md:text-2xl font-display font-black tracking-tighter text-ink">{g.value}</div>
            <p className="text-[10px] font-bold text-ink/60">{g.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
    <div className="flex flex-wrap gap-1.5 items-center justify-center">
      {(slide.chips || []).map((chip) => (
        <motion.span
          key={chip.label}
          whileHover={{ scale: 1.08, rotate: [0, -2, 2, 0], transition: { duration: 0.15 } }}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border-2 border-black ${chip.muted ? 'bg-ink/5 text-ink/50 border-ink/30' : 'bg-white text-ink'}`}
        >
          {chip.label}
        </motion.span>
      ))}
    </div>
  </div>
);

const SLIDE_LAYOUTS = { metric: MetricSlide, grid: GridSlide };

const slides = heroSlides.map((slide) => {
  const Layout = SLIDE_LAYOUTS[slide.layout] || MetricSlide;
  return {
    ...slide,
    cardBg: (CARD_THEMES[slide.theme] || CARD_THEMES.white).bg,
    content: <Layout slide={slide} />,
  };
});

const HeroSection = () => {
  const shouldReduceMotion = useReducedMotion();
  const [slideIndex, setSlideIndex] = useState(0);
  const [slidePaused, setSlidePaused] = useState(false);

  useEffect(() => {
    if (slidePaused || shouldReduceMotion) return;
    const timer = setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slidePaused, shouldReduceMotion]);

  return (
    <section className="w-full pt-20 md:pt-24 lg:pt-28">
      <div className="max-w-[1200px] mx-auto px-4 md:px-6">
        <motion.div
          className="grid lg:grid-cols-3 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div
            variants={childVariants}
            whileHover={{ scale: 1.005, transition: { duration: 0.2 } }}
            className="lg:col-span-2 bg-white border-2 border-black rounded-2xl p-8 md:p-12 lg:p-14 relative overflow-hidden lg:h-[480px]"
            style={{ boxShadow: '10px 10px 0px 0px rgb(var(--c-coral))' }}
          >
            <div className="flex flex-col md:grid md:grid-cols-3 gap-6 md:gap-8 relative z-10">
              <div className="md:col-span-1 flex flex-col items-center md:items-start text-center md:text-left">
                <div className="w-36 h-36 md:w-44 md:h-44 overflow-hidden rounded-2xl border-2 border-black rotate-[-1deg] mx-auto md:mx-0" style={{ boxShadow: '6px 6px 0px 0px rgb(var(--c-coral))' }}>
                  <img
                    src={hero.portrait}
                    alt={hero.portraitAlt || site.name}
                    loading="eager"
                    // React 18 doesn't know `fetchPriority`, so pass the raw HTML attribute.
                    {...{ fetchpriority: 'high' }}
                    width="176"
                    height="176"
                    className="w-full h-full object-cover"
                  />
                </div>
                <motion.div variants={childVariants} className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-4">
                  {hero.badges[0] && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-ink text-white text-xs font-bold border-2 border-black">
                      <Star className="w-3 h-3 text-coral" fill="currentColor" />
                      {hero.badges[0]}
                    </span>
                  )}
                  {hero.badges.slice(1).map((badge) => (
                    <span key={badge} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-coral text-ink text-[10px] font-bold border-2 border-black">
                      {badge}
                    </span>
                  ))}
                </motion.div>
                <motion.h1 variants={childVariants} className="text-ink text-2xl md:text-3xl font-display font-black tracking-tighter leading-none mt-3">
                  {site.name}
                </motion.h1>
              </div>

              <div className="md:col-span-2">
                <motion.p variants={childVariants} className="text-base md:text-lg text-ink/60 font-display font-bold tracking-tight">
                  {hero.headline}
                </motion.p>

                {hero.intro.map((line, i) => (
                  <motion.p key={i} variants={childVariants} className={`${i === 0 ? 'mt-3' : 'mt-2'} text-ink/70 text-sm md:text-base`}>
                    {line}
                  </motion.p>
                ))}

                <motion.div variants={childVariants} className="flex flex-wrap gap-2 md:gap-3 mt-5">
                  <div className="relative inline-flex group">
                    <div className="absolute inset-0 rounded-lg border-2 border-black bg-coral translate-x-[3px] translate-y-[3px]" />
                    <button
              onClick={() => { trackEvent('hero_cta', 'lets_talk'); openScheduleBooking(); }}
              className="relative z-10 bg-ink text-white rounded-lg border-2 border-black px-3 md:px-4 py-2 text-xs md:text-sm font-bold inline-flex items-center gap-1.5 md:gap-2 min-h-[44px] transition-transform duration-150 group-hover:translate-x-[3px] group-hover:translate-y-[3px]"
            >
              <Calendar className="w-3.5 h-3.5 md:w-4 md:h-4" aria-hidden="true" />
              {hero.primaryCta}
                    </button>
                  </div>
                  <div className="relative inline-flex group">
                    <div className="absolute inset-0 rounded-lg border-2 border-black bg-lemon translate-x-[3px] translate-y-[3px]" />
                    <Link
                      onClick={() => trackEvent('hero_cta', 'see_work')}
                      to={hero.secondaryCta.to}
                      className="relative z-10 bg-white text-ink rounded-lg border-2 border-black px-3 md:px-4 py-2 text-xs md:text-sm font-bold min-h-[44px] inline-flex items-center gap-1.5 md:gap-2 transition-transform duration-150 group-hover:translate-x-[3px] group-hover:translate-y-[3px]"
                    >
                      <FileText className="w-3.5 h-3.5 md:w-4 md:h-4" />
                      {hero.secondaryCta.label}
                    </Link>
                  </div>
                </motion.div>

                <motion.div variants={childVariants} className="flex flex-wrap gap-2 mt-6">
                  {hero.tags.map((tag) => (
                    <motion.span
                      key={tag}
                      whileHover={{ scale: 1.08, rotate: [0, -2, 2, 0], transition: { duration: 0.2 } }}
                      className="px-2.5 py-1 rounded-lg text-xs font-bold bg-canvas text-ink border-2 border-black cursor-default"
                    >
                      {tag}
                    </motion.span>
                  ))}
                </motion.div>
              </div>
            </div>

            <div className="absolute -top-6 -right-4 w-12 h-12 bg-coral border-2 border-black rounded-lg rotate-12 hidden md:block" />
            <div className="absolute top-12 right-4 w-8 h-8 bg-lemon border-2 border-black rounded-lg -rotate-6 hidden md:block" />
            <div className="absolute -bottom-8 -left-4 w-16 h-16 rounded-full bg-canvas border-2 border-black hidden md:block" />
          </motion.div>

          <motion.div
            variants={childVariants}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className={`${slides[slideIndex].cardBg} group border-2 border-black rounded-2xl p-8 md:p-10 flex flex-col relative overflow-hidden h-[480px] transition-colors duration-500`}
            style={{ boxShadow: '10px 10px 0px 0px rgb(var(--c-ink))' }}
          >
            <motion.div
              key={slideIndex + (slidePaused ? '-paused' : '')}
              initial={{ width: slidePaused ? 'auto' : '0%' }}
              animate={{ width: '100%' }}
              transition={slidePaused ? { duration: 0 } : { duration: 5, ease: 'linear' }}
              className="absolute top-0 left-0 h-1 bg-ink/80"
            />
            <div className="relative z-10 flex-1 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-ink text-white text-xs font-bold border-2 border-black group-hover:scale-105 transition-transform duration-200">
                  {slides[slideIndex].title}
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={slides[slideIndex].company}
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.25 }}
                    className={`text-[10px] font-bold text-ink/70 group-hover:underline decoration-dotted underline-offset-2 transition-all duration-200`}
                  >
                    {slides[slideIndex].company}
                  </motion.span>
                </AnimatePresence>
              </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={slideIndex}
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="flex-1 min-h-[200px]"
                    aria-live="polite"
                  >
                    {slides[slideIndex].content}
                  </motion.div>
                </AnimatePresence>

              <div className="flex items-center justify-center gap-2 pt-4">
                <motion.button
                  onClick={() => { trackEvent('hero_slideshow', slidePaused ? 'play' : 'pause'); setSlidePaused(!slidePaused); }}
                  whileHover={{ scale: 1.2 }}
                  whileTap={{ scale: 0.8 }}
                  className="w-5 h-5 rounded-full bg-white border border-black flex items-center justify-center hover:bg-canvas transition-colors"
                  aria-label={slidePaused ? 'Play slideshow' : 'Pause slideshow'}
                >
                  {slidePaused ? <Play className="w-2.5 h-2.5 text-ink" /> : <Pause className="w-2.5 h-2.5 text-ink" />}
                </motion.button>
                {slides.map((_, i) => (
                  <motion.button
                    key={i}
                    onClick={() => { trackEvent('hero_slideshow', 'dot_nav', slides[i].id, i); setSlideIndex(i); }}
                    whileHover={{ scale: 1.5 }}
                    whileTap={{ scale: 0.8 }}
                    aria-label={`Show slide ${i + 1}: ${slides[i].title}`}
                    className={`w-2.5 h-2.5 rounded-full border border-black transition-all duration-300 ${
                      i === slideIndex ? 'bg-ink scale-110' : 'bg-white hover:bg-ink/30'
                    }`}
                  />
                ))}
              </div>
            </div>
            <div className="absolute -bottom-4 -right-4 w-16 h-16 bg-purple/60 border-2 border-black rounded-lg -rotate-12 hidden md:block group-hover:rotate-[-8deg] group-hover:scale-110 transition-all duration-300" />
          </motion.div>
        </motion.div>


      </div>
    </section>
  );
};

export default HeroSection;
