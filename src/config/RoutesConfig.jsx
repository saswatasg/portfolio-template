import React, { Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import site from '@site';

const Home = React.lazy(() => import('@/pages/Home'));
const About = React.lazy(() => import('@/pages/About'));
const Experience = React.lazy(() => import('@/pages/Experience'));
const Work = React.lazy(() => import('@/pages/Work'));
const CaseStudy = React.lazy(() => import('@/pages/CaseStudy'));
const Contact = React.lazy(() => import('@/pages/Contact'));
const Roadmap = React.lazy(() => import('@/pages/Roadmap'));
const BlogIndex = React.lazy(() => import('@/pages/blog/BlogIndex'));
const BlogPost = React.lazy(() => import('@/pages/blog/BlogPost'));
const NotFound = React.lazy(() => import('@/pages/NotFound'));

const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  in: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } },
  out: { opacity: 0, y: -20, scale: 0.98, transition: { duration: 0.2 } },
};

const PageLoader = () => (
  <div className="flex flex-col justify-center items-center min-h-[calc(100vh-200px)] w-full gap-4">
    <div className="w-12 h-12 rounded-full bg-muted animate-pulse"></div>
    <div className="w-32 h-4 rounded bg-muted animate-pulse"></div>
    <div className="w-24 h-3 rounded bg-muted animate-pulse"></div>
  </div>
);

const AnimatedPage = ({ children }) => (
  <motion.div initial="initial" animate="in" exit="out" variants={pageVariants}>
    <Suspense fallback={<PageLoader />}>{children}</Suspense>
  </motion.div>
);

const RoutesConfig = () => {
  const location = useLocation();

  return (
    <AnimatePresence>
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<AnimatedPage><Home /></AnimatedPage>} />
        <Route path="/about" element={<AnimatedPage><About /></AnimatedPage>} />
        <Route path="/experience" element={<AnimatedPage><Experience /></AnimatedPage>} />
        <Route path="/work" element={<AnimatedPage><Work /></AnimatedPage>} />
        {/* Old paths kept as redirects so shared links keep working. */}
        <Route path="/projects" element={<Navigate to="/work" replace />} />
        <Route path="/case-studies" element={<Navigate to="/work" replace />} />
        <Route path="/case-studies/:slug" element={<AnimatedPage><CaseStudy /></AnimatedPage>} />
        <Route path="/contact" element={<AnimatedPage><Contact /></AnimatedPage>} />
        {site.features.roadmap && <Route path="/roadmap" element={<AnimatedPage><Roadmap /></AnimatedPage>} />}
        <Route path="/blog" element={<AnimatedPage><BlogIndex /></AnimatedPage>} />
        <Route path="/blog/:slug" element={<AnimatedPage><BlogPost /></AnimatedPage>} />
        <Route path="*" element={<AnimatedPage><NotFound /></AnimatedPage>} />
      </Routes>
    </AnimatePresence>
  );
};

export default RoutesConfig;
