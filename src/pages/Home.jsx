import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import HeroSection from '@/components/home/HeroSection';
import WhatIDoSection from '@/components/home/WhatIDoSection';
import Marquee from '@/components/Marquee';
import TestimonialCarousel from '@/components/home/TestimonialCarousel';
import LatestWriting from '@/components/home/LatestWriting';
import PageMeta from '@/components/PageMeta';
import site from '@site';
import { statusBanner } from '@/content/profile';
import testimonials from '@/content/testimonials';

const BANNER_KEY = 'status-banner-dismissed';

const Home = () => {
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(BANNER_KEY)) {
      setBannerDismissed(true);
    }
  }, []);

  const dismissBanner = () => {
    sessionStorage.setItem(BANNER_KEY, 'true');
    setBannerDismissed(true);
  };

  return (
    <>
      <PageMeta />
      <div className="flex-grow flex flex-col">
        {site.features.statusBanner && statusBanner && !bannerDismissed && (
          <div className="w-full bg-lemon border-b-2 border-black py-2 px-4 flex items-center justify-center relative">
            <span className="text-xs font-black text-ink text-center">
              {statusBanner}
            </span>
            <button
              onClick={dismissBanner}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-transparent cursor-pointer hover:opacity-60"
              aria-label="Dismiss banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <HeroSection />
        <div className="mt-6">
          <Marquee />
        </div>
        <div className="pb-16">
          <WhatIDoSection />
        </div>
        {testimonials.length > 0 && <TestimonialCarousel />}
        <LatestWriting />
      </div>
    </>
  );
};

export default Home;
