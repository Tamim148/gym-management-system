'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import { buttonClass, CtaArrow } from '@/components/ui/Button';
import type { BranchItem } from '@/lib/types';
import { HERO_REELS, occupancyPct, VALUE_POINTS } from './content';

// Place in the load sequence (see .va-rise in globals.css).
const step = (i: number) => ({ '--i': i }) as CSSProperties;
// Landscape screens get the 4:3 centre crop; portrait screens the full vertical clip.
const WIDE = '(min-aspect-ratio: 1/1)';
const COUNT = HERO_REELS.length;

export function Hero({ branches, live }: { branches: BranchItem[]; live: boolean }) {
  const [active, setActive] = useState(0);
  // Layers whose media is in the DOM: the one on screen and the one after it, so the next clip is ready.
  const [mounted, setMounted] = useState<ReadonlySet<number>>(() => new Set([0, 1]));
  // Decided on the client only (reduced motion, Data Saver), so the server render is always the still.
  const [motion, setMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(true);
  const [filled, setFilled] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const progress = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const update = () => setMotion(!mq.matches && !saveData);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Crowd bars fill once the headline has risen, so the eye lands on them last.
  useEffect(() => {
    const id = window.setTimeout(() => setFilled(true), 550);
    return () => window.clearTimeout(id);
  }, []);

  // No decoding off-screen: the tour stops while the hero is scrolled away.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const goTo = useCallback((i: number) => {
    const next = videos.current[i];
    if (next) next.currentTime = 0;
    for (const bar of progress.current) if (bar) bar.style.transform = 'scaleX(0)';
    setActive(i);
    setMounted((prev) => new Set(prev).add(i).add((i + 1) % COUNT));
  }, []);

  useEffect(() => {
    videos.current.forEach((v, i) => {
      if (!v) return;
      if (i === active && motion && !paused && inView) {
        v.play().catch((err: unknown) => {
          // Autoplay refused (e.g. iOS Low Power Mode): keep the still and offer Play.
          if (err instanceof DOMException && err.name === 'NotAllowedError') setPaused(true);
        });
      } else {
        v.pause();
      }
    });
  }, [active, motion, paused, inView, mounted]);

  // The active segment tracks playback per frame; React never sets this transform while video runs.
  useEffect(() => {
    if (!motion || paused || !inView) return;
    let raf = 0;
    const tick = () => {
      const v = videos.current[active];
      const bar = progress.current[active];
      if (v && bar && v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, motion, paused, inView]);

  const totalCurrent = branches.reduce((sum, b) => sum + b.currentOccupancy, 0);
  const totalMax = branches.reduce((sum, b) => sum + b.maxOccupancy, 0);

  return (
    <section id="top" ref={sectionRef} className="relative isolate flex min-h-svh flex-col overflow-hidden bg-black">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {HERO_REELS.map((reel, i) =>
          mounted.has(i) ? (
            <div
              key={reel.key}
              className={`absolute inset-0 transition-[opacity,scale] duration-1000 ease-out-expo motion-reduce:scale-100 ${
                i === active ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'
              }`}
            >
              <picture>
                <source media={WIDE} srcSet={`/images/hero/${reel.media}-wide.jpg`} />
                {/* eslint-disable-next-line @next/next/no-img-element -- art-directed still under the video */}
                <img
                  src={`/images/hero/${reel.media}-tall.jpg`}
                  alt=""
                  fetchPriority={i === 0 ? 'high' : 'auto'}
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </picture>
              {motion ? (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  muted
                  playsInline
                  preload="auto"
                  disablePictureInPicture
                  onPlaying={(e) => {
                    e.currentTarget.dataset.ready = '';
                  }}
                  onEnded={() => {
                    if (i === active) goTo((i + 1) % COUNT);
                  }}
                  className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-700 ease-out data-ready:opacity-100"
                >
                  <source src={`/videos/hero/${reel.media}-wide.mp4`} media={WIDE} type="video/mp4" />
                  <source src={`/videos/hero/${reel.media}-tall.mp4`} type="video/mp4" />
                </video>
              ) : null}
            </div>
          ) : null,
        )}
        {/* Scrims: the header reads at the top, the copy on the left (bottom on phones), the switcher along the foot. */}
        <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-black/70 to-transparent" />
        <div className="absolute inset-0 bg-linear-to-t from-black via-black/55 to-black/20 md:bg-linear-to-r md:from-black/90 md:via-black/45 md:to-black/5" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-linear-to-t from-black to-transparent" />
      </div>

      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-4 pt-28 pb-10 md:justify-center md:px-6 md:pb-14">
        <div className="max-w-3xl">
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
          <ul className="va-rise mt-8 hidden flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-silver sm:flex" style={step(4)}>
            {VALUE_POINTS.map((p) => (
              <li key={p} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-crimson" aria-hidden="true" />
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="va-rise" style={step(5)}>
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div role="group" aria-label="Club videos" className="grid grid-cols-4 gap-x-3 md:gap-x-8">
            {HERO_REELS.map((reel, i) => {
              const branch = reel.code ? branches.find((b) => b.code === reel.code) : undefined;
              const pct = reel.code
                ? branch
                  ? occupancyPct(branch.currentOccupancy, branch.maxOccupancy)
                  : null
                : occupancyPct(totalCurrent, totalMax);
              const isActive = i === active;
              return (
                <button
                  key={reel.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    if (!isActive) goTo(i);
                  }}
                  className="group relative pt-4 pb-3 text-left focus-visible:outline-offset-4"
                >
                  <span className="absolute inset-x-0 top-0 h-0.5 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
                    <span
                      ref={(el) => {
                        progress.current[i] = el;
                      }}
                      className="block h-full origin-left bg-crimson [transform:scaleX(0)]"
                      style={motion ? undefined : { transform: `scaleX(${isActive ? 1 : 0})` }}
                    />
                  </span>
                  <span
                    className={`block font-display text-sm leading-none font-bold uppercase transition-colors sm:text-lg md:text-xl ${
                      isActive ? 'text-chalk' : 'text-silver group-hover:text-chalk'
                    }`}
                  >
                    {reel.label}
                  </span>
                  {pct !== null ? (
                    <>
                      <span className="mt-2 block text-xs font-bold text-chalk tabular-nums sm:text-sm">
                        {pct}% <span className="font-medium text-chrome">full</span>
                      </span>
                      <span
                        className="mt-2 block h-1 overflow-hidden rounded-full bg-white/15"
                        role="meter"
                        aria-label={`${reel.label} occupancy`}
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <span
                          className="block h-full rounded-full bg-crimson transition-[width] duration-1000 ease-out-expo"
                          style={{ width: filled ? `${pct}%` : '0%' }}
                        />
                      </span>
                    </>
                  ) : null}
                </button>
              );
            })}
          </div>
          {/* Pause sits at the left: the chat launcher is fixed bottom-right and would cover it on phones. */}
          <div className="flex min-h-14 items-center gap-2 border-t border-white/10 py-1">
            {motion ? (
              <button
                type="button"
                onClick={() => {
                  // Safari only honours play() inside the tap itself, so start it here, not in the effect.
                  if (paused) void videos.current[active]?.play().catch(() => undefined);
                  setPaused(!paused);
                }}
                aria-label={paused ? 'Play club videos' : 'Pause club videos'}
                className="-ml-3 flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-silver transition-colors hover:bg-white/10 hover:text-chalk"
              >
                {paused ? <Play className="h-4 w-4" strokeWidth={2} /> : <Pause className="h-4 w-4" strokeWidth={2} />}
              </button>
            ) : null}
            <p className="text-xs text-chrome">
              {live ? 'Crowd numbers are live from the turnstiles.' : 'Typical occupancy. Live numbers appear when the gym system is online.'}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
