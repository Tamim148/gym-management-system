'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Clock, MapPin } from 'lucide-react';
import { buttonClass, CtaArrow } from '@/components/ui/Button';
import type { BranchItem } from '@/lib/types';
import { DEFAULT_STAFFED_HOURS, occupancyPct, type Club, type ClubStop } from './content';
import { useMotionAllowed } from './hooks';

// Landscape screens get the 4:3 crop; portrait screens the full vertical clip.
const WIDE = '(min-aspect-ratio: 1/1)';
// Each stop owns an equal stretch of scroll: this share lingers at the stop, the rest walks to the next one.
const LINGER = 0.55;

/** Second of the clip to show at scroll position `x`, measured in stops (0 to stops.length). */
function clipTime(stops: ClubStop[], x: number): number {
  const i = Math.min(stops.length - 1, Math.floor(x));
  const { from, to } = stops[i];
  const next = stops[i + 1];
  if (!next) return from + (to - from) * (x - i);
  const t = x - i;
  return t < LINGER ? from + (to - from) * (t / LINGER) : to + (next.from - to) * ((t - LINGER) / (1 - LINGER));
}

/** The club's floor, filmed from the front desk to the back: scrolling moves the camera. */
export function ClubWalk({ club, branch, live }: { club: Club; branch: BranchItem; live: boolean }) {
  const { slug, stops } = club;
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const motion = useMotionAllowed();
  const walk = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const el = walk.current;
    if (!el) return;
    let raf = 0;
    let last = 0;
    let time = -1;
    const tick = (now: number) => {
      const { top, height } = el.getBoundingClientRect();
      const room = height - (stage.current?.offsetHeight ?? 0);
      const x = Math.min(1, Math.max(0, -top / room)) * stops.length;

      setActive(Math.min(stops.length - 1, Math.floor(x + (1 - LINGER) / 2)));
      fills.current.forEach((bar, i) => {
        if (bar) bar.style.transform = `scaleX(${Math.min(1, Math.max(0, x - i))})`;
      });

      // The camera eases after the scroll, so a mouse wheel's jumps read as walking.
      const target = clipTime(stops, x);
      time = time < 0 || Math.abs(target - time) < 0.01 ? target : time + (target - time) * (1 - Math.exp(-(now - last) / 110));
      last = now;
      const v = video.current;
      if (v?.paused && v.readyState >= 1 && !v.seeking && Math.abs(v.currentTime - time) > 1 / 60) v.currentTime = time;

      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (entry.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [stops]);

  const goTo = (i: number) => {
    const el = walk.current;
    if (!el || !stage.current) return;
    const room = el.offsetHeight - stage.current.offsetHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + (i === 0 ? 0 : ((i + LINGER / 4) / stops.length) * room);
    window.scrollTo({ top, behavior: motion ? 'smooth' : 'auto' });
  };

  const pct = occupancyPct(branch.currentOccupancy, branch.maxOccupancy);

  return (
    <section ref={walk} aria-label={`Walk through ${club.label}`} className="relative h-[500svh] bg-black">
      <div ref={stage} className="sticky top-0 isolate flex h-svh flex-col justify-end overflow-hidden bg-black">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          {/* Stills carry the walk until the clip can play, and for good with reduced motion, Data Saver or refused playback. */}
          {stops.map((stop, i) =>
            i === 0 || (!ready && i <= active + 1) ? (
              <picture key={stop.key}>
                <source media={WIDE} srcSet={`/images/clubs/${slug}-${stop.key}-wide.jpg`} />
                {/* eslint-disable-next-line @next/next/no-img-element -- art-directed still under the video */}
                <img
                  src={`/images/clubs/${slug}-${stop.key}-tall.jpg`}
                  alt=""
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
                    i <= active ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </picture>
            ) : null,
          )}
          {motion ? (
            <video
              ref={video}
              // Phones only paint a frame after real playback has started: play, then hand the clip to the scroll.
              autoPlay
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              onPlaying={(e) => {
                e.currentTarget.pause();
                setReady(true);
              }}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${ready ? 'opacity-100' : 'opacity-0'}`}
            >
              <source src={`/videos/clubs/${slug}-walk-wide.mp4`} media={WIDE} type="video/mp4" />
              <source src={`/videos/clubs/${slug}-walk-tall.mp4`} type="video/mp4" />
            </video>
          ) : null}
          <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-4/5 bg-linear-to-t from-black via-black/70 to-transparent md:h-3/4" />
        </div>

        <div className="mx-auto w-full max-w-7xl px-4 md:px-6">
          {/* Intro and captions share one cell and swap as the camera moves. */}
          <div className="grid items-end pb-8 md:pb-10">
            <div
              inert={active !== 0}
              className={`col-start-1 row-start-1 grid gap-6 transition-opacity duration-300 ease-out md:grid-cols-[1fr_21rem] md:items-end md:gap-12 ${
                active === 0 ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div>
                <h1 className="font-display text-7xl leading-[0.88] font-extrabold tracking-[-0.02em] text-chalk uppercase md:text-8xl">
                  {club.label}
                </h1>
                <p className="mt-4 max-w-md text-lg text-balance text-silver">You&apos;re at the front desk. Scroll to walk the floor.</p>
              </div>
              <div className="text-sm text-silver">
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                  {branch.address}
                </p>
                <p className="mt-1.5 flex items-start gap-2">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                  {branch.staffedHours ?? DEFAULT_STAFFED_HOURS}
                </p>
                {live ? (
                  <div className="mt-4">
                    <p className="flex items-baseline justify-between">
                      On the floor now
                      <span className="font-bold text-chalk tabular-nums">
                        {branch.currentOccupancy} of {branch.maxOccupancy}
                      </span>
                    </p>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/20" role="meter" aria-label="Occupancy" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-crimson" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                ) : null}
                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Link href={`/onboard?branch=${encodeURIComponent(club.code)}`} className={buttonClass('primary', 'lg', 'group px-3 whitespace-nowrap')}>
                    Join here
                    <CtaArrow />
                  </Link>
                  <a href="#free-pass" className={buttonClass('secondary', 'lg', 'border-white/30 bg-black/40 px-3 whitespace-nowrap')}>
                    Free pass
                  </a>
                </div>
              </div>
            </div>

            {stops.slice(1).map((stop, i) => (
              <div
                key={stop.key}
                className={`pointer-events-none col-start-1 row-start-1 transition-[opacity,translate] duration-500 ease-out-expo ${
                  active === i + 1 ? 'opacity-100' : 'opacity-0 motion-safe:translate-y-4'
                }`}
              >
                <h2 className="font-display text-6xl leading-[0.9] font-extrabold tracking-[-0.02em] text-chalk uppercase md:text-8xl">
                  {stop.title}
                </h2>
                <p className="mt-4 max-w-md text-lg text-balance text-silver">{stop.text}</p>
              </div>
            ))}
          </div>

          <div role="group" aria-label="Stops on the walk" className="grid grid-cols-5 gap-x-2 md:gap-x-6">
            {stops.map((stop, i) => (
              <button
                key={stop.key}
                type="button"
                aria-current={i === active ? 'step' : undefined}
                onClick={() => goTo(i)}
                className="group relative min-h-12 pt-1 text-left focus-visible:outline-offset-4"
              >
                <span className="absolute inset-x-0 top-0 h-0.5 overflow-hidden rounded-full bg-white/25" aria-hidden="true">
                  <span
                    ref={(el) => {
                      fills.current[i] = el;
                    }}
                    className="block h-full origin-left bg-crimson [transform:scaleX(0)]"
                  />
                </span>
                <span
                  className={`font-display text-sm font-bold uppercase transition-colors md:text-xl ${
                    i === active ? 'text-chalk' : 'text-silver group-hover:text-chalk'
                  }`}
                >
                  {stop.label}
                </span>
              </button>
            ))}
          </div>
          {/* Left-aligned: the chat launcher is fixed bottom-right. */}
          <div className="border-t border-white/10 py-1">
            <a href="#busy-hours" className="inline-flex min-h-12 items-center text-sm font-semibold text-silver underline decoration-white/30 transition-colors hover:text-chalk hover:decoration-white">
              Skip the walk
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
