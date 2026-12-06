'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { buttonClass, CtaArrow } from '@/components/ui/Button';
import type { BranchItem } from '@/lib/types';
import { occupancyPct, VALUE_POINTS } from './content';

// Place in the load sequence (see .va-rise in globals.css).
const step = (i: number) => ({ '--i': i }) as CSSProperties;

export function Hero({ branches, live }: { branches: BranchItem[]; live: boolean }) {
  // Bars fill once the headline has risen, so the eye lands on them last.
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setFilled(true), 550);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <section className="va-grain relative flex min-h-svh flex-col overflow-hidden bg-black pt-[4.5rem]">
      <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-4 py-14 md:px-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <h1 className="font-display text-6xl leading-[0.88] font-extrabold tracking-[-0.02em] text-balance text-chalk uppercase sm:text-7xl lg:text-[6.5rem]">
            <span className="va-rise block" style={step(0)}>Three clubs.</span>
            <span className="va-rise block text-crimson" style={step(1)}>One membership.</span>
          </h1>
          <p className="va-rise mt-6 max-w-xl text-lg leading-relaxed text-silver" style={step(2)}>
            Gulshan-1, Dhanmondi and Uttara. Train any hour with your RFID card or a QR pass on your
            phone, and the gate checks your membership for you.
          </p>
          <div className="va-rise mt-8 flex flex-wrap gap-3" style={step(3)}>
            <Link href="/onboard" className={buttonClass('primary', 'lg', 'group px-8 text-base')}>
              Join Now
              <CtaArrow />
            </Link>
            <a href="#free-pass" className={buttonClass('secondary', 'lg', 'border-white/30 bg-black/40 px-8 text-base')}>
              Claim a free pass
            </a>
          </div>
          <ul className="va-rise mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-silver" style={step(4)}>
            {VALUE_POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-crimson" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* shortcut: source photos are 172px wide, so the frame stays ~2.4x; go full-bleed once originals arrive. */}
        <div className="va-unveil va-grain relative hidden aspect-[4/3] w-full max-w-[26rem] justify-self-end overflow-hidden rounded-2xl border border-white/10 xl:col-span-5 xl:block">
          <Image src="/images/red-led-rack.jpg" alt="Squat racks under red light at a Vintage Aesthetics club" fill priority sizes="416px" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
        </div>
      </div>

      <div className="border-t border-white/15 bg-black/70">
        <div className="mx-auto grid max-w-7xl gap-x-8 gap-y-4 px-4 py-5 md:grid-cols-3 md:px-6">
          {branches.map((b) => {
            const pct = occupancyPct(b.currentOccupancy, b.maxOccupancy);
            return (
              <div key={b.id}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-display text-lg font-bold text-chalk uppercase">{b.name}</span>
                  <span className="text-sm font-bold text-chalk tabular-nums">
                    {pct}% <span className="font-medium text-chrome">full</span>
                  </span>
                </div>
                <div
                  className="mt-2 h-1 overflow-hidden rounded-full bg-white/15"
                  role="meter"
                  aria-label={`${b.name} occupancy`}
                  aria-valuenow={pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-crimson transition-[width] duration-1000 ease-out-expo"
                    style={{ width: filled ? `${pct}%` : '0%' }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mx-auto max-w-7xl px-4 pb-4 text-xs text-chrome md:px-6">
          {live ? 'Live from the turnstiles right now.' : 'Typical occupancy. Live numbers appear when the gym system is online.'}
        </p>
      </div>
    </section>
  );
}
