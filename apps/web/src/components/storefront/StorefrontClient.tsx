'use client';

import { useEffect } from 'react';
import { ClosingCta, SiteFooter } from './Closing';
import { Faq } from './Faq';
import { FreePass } from './FreePass';
import { Hero } from './Hero';
import { Locations } from './Locations';
import { Plans } from './Plans';
import { SiteHeader } from './SiteHeader';
import { Training } from './Training';
import { useStorefrontData } from './useStorefrontData';

export function StorefrontClient() {
  const { branches, plans, live } = useStorefrontData();

  // Scroll reveal: sections marked data-reveal fade up once as they enter view (CSS in globals.css).
  // data-motion is only set here, so with JS off or before hydration nothing is hidden.
  useEffect(() => {
    const root = document.documentElement;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          e.target.setAttribute('data-in', '');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    root.dataset.motion = '';
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      delete root.dataset.motion;
    };
  }, []);

  return (
    <div className="min-h-screen bg-black text-chalk">
      <SiteHeader />
      <main>
        <Hero branches={branches} live={live} />
        <Locations branches={branches} />
        <Training />
        <Plans plans={plans} />
        <FreePass branches={branches} />
        <Faq />
        <ClosingCta />
      </main>
      <SiteFooter branches={branches} />
    </div>
  );
}
