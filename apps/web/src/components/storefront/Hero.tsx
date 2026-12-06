'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';
import type { BranchItem } from '@/lib/types';
import { occupancyPct, VALUE_POINTS } from './content';

export function Hero({ branches, live }: { branches: BranchItem[]; live: boolean }) {
  // Bars start empty and fill once mounted: the page's one entrance moment.
  const [filled, setFilled] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setFilled(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] flex-col overflow-hidden bg-black">
      <Image
        src="/images/hero-floor.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black via-black/80 to-black/20" />
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/10 to-transparent" />

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-16 md:px-6">
        <h1 className="max-w-4xl font-display text-6xl leading-[0.88] font-extrabold tracking-[-0.02em] text-balance text-chalk uppercase sm:text-7xl lg:text-[7rem]">
          Three clubs.
          <br />
          <span className="text-crimson">One membership.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-silver">
          Gulshan-1, Dhanmondi and Uttara. Train any hour with your RFID card or a QR pass on your
          phone, and the gate checks your membership for you.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/onboard" className={buttonClass('primary', 'lg', 'px-8 text-base')}>
            Join Now
          </Link>
          <a
            href="#free-pass"
            className={buttonClass('secondary', 'lg', 'border-white/30 bg-black/40 px-8 text-base')}
          >
            Claim a free pass
          </a>
        </div>
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-silver">
          {VALUE_POINTS.map((p) => (
            <li key={p} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-crimson" aria-hidden="true" />
              {p}
            </li>
          ))}
        </ul>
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
