'use client';

import { ClosingCta, SiteFooter } from './Closing';
import { Faq } from './Faq';
import { FreePass } from './FreePass';
import { Hero } from './Hero';
import { useReveal } from './hooks';
import { Locations } from './Locations';
import { Plans } from './Plans';
import { SiteHeader } from './SiteHeader';
import { Training } from './Training';
import { useStorefrontData } from './useStorefrontData';

export function StorefrontClient() {
  const { branches, plans, live } = useStorefrontData();
  useReveal();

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
