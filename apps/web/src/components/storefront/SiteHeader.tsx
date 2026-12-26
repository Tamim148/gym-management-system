'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X } from 'lucide-react';
import { BrandCrest } from '@/components/ui/BrandCrest';
import { buttonClass } from '@/components/ui/Button';
import { CONTACT_HREF, NAV_LEFT, NAV_MORE, NAV_RIGHT } from './content';

const ALL_LINKS = [...NAV_LEFT, ...NAV_RIGHT, ...NAV_MORE];

// Full-height item so the active underline sits on the bar's bottom edge; white text, crimson rule
// (crimson text on black is 4.25:1, under the small-text minimum).
const itemClass = (active: boolean) =>
  `relative flex h-full items-center gap-1 text-sm font-semibold transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:bg-crimson after:transition-transform after:duration-200 after:ease-out hover:text-chalk hover:after:scale-x-100 ${
    active ? 'text-chalk after:scale-x-100' : 'text-silver after:scale-x-0'
  }`;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const onHome = usePathname() === '/';
  // A club page sits under Locations.
  const [current, setCurrent] = useState(onHome ? 'top' : 'locations');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Scroll-spy: the section crossing a band just above mid-screen owns the underline.
  useEffect(() => {
    if (!onHome) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id);
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    for (const l of ALL_LINKS) {
      const el = l.href.startsWith('/#') ? document.getElementById(l.href.slice(2)) : null;
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [onHome]);

  const isActive = (href: string) => href === `/#${current}`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 border-b border-white/10 backdrop-blur-md transition-colors duration-200 ease-out ${
        scrolled || open ? 'bg-black/85' : 'bg-black/45'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 md:px-6 xl:grid xl:grid-cols-[1fr_auto_1fr]">
        {/* Desktop: links left of the crest */}
        <nav className="hidden h-full items-center gap-7 xl:flex" aria-label="Main">
          {NAV_LEFT.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? 'true' : undefined} className={itemClass(isActive(l.href))}>
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Phones and tablets: crest left, like the reference */}
        <Link href="/#top" className="flex items-center gap-3 xl:hidden" aria-label="Vintage Aesthetics Gym home">
          <BrandCrest size={44} priority />
          <span className="hidden font-display text-xl font-extrabold tracking-wide text-chalk uppercase sm:inline">
            Vintage Aesthetics
          </span>
        </Link>

        {/* Desktop: centred crest, hanging just past the bar */}
        <Link href="/#top" className="hidden translate-y-2 xl:block" aria-label="Vintage Aesthetics Gym home">
          <BrandCrest size={68} priority />
        </Link>

        <div className="hidden h-full items-center justify-end gap-7 xl:flex">
          {NAV_RIGHT.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? 'true' : undefined} className={itemClass(isActive(l.href))}>
              {l.label}
            </Link>
          ))}
          <MoreMenu active={NAV_MORE.some((l) => isActive(l.href))} />
          <div className="flex items-center gap-2">
            <a href={CONTACT_HREF} className={buttonClass('secondary', 'sm', 'border-white/30 bg-transparent px-4')}>
              Contact us
            </a>
            <Link href="/onboard" className={buttonClass('primary', 'sm', 'px-5')}>
              Join Now
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <Link href="/onboard" className={buttonClass('primary', 'sm', 'px-4')}>
            Join Now
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="site-menu"
            className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/20 text-chalk"
          >
            {open ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
          </button>
        </div>
      </div>

      {open ? (
        <nav id="site-menu" className="border-t border-steel px-4 pb-5 xl:hidden" aria-label="Main">
          {[...ALL_LINKS, { href: CONTACT_HREF, label: 'Contact us' }].map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              aria-current={isActive(l.href) ? 'true' : undefined}
              className={`flex min-h-12 items-center border-b border-steel text-base font-semibold hover:text-chalk ${
                isActive(l.href) ? 'text-chalk' : 'text-silver'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}

function MoreMenu({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={wrap} className="relative h-full">
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls="nav-more"
        onClick={() => setOpen((v) => !v)}
        className={itemClass(active || open)}
      >
        More
        <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} strokeWidth={2} aria-hidden="true" />
      </button>
      {open ? (
        <div
          id="nav-more"
          className="absolute top-full right-0 mt-2 w-60 rounded-2xl border border-steel bg-black/95 p-2 shadow-[0_16px_40px_rgba(0,0,0,0.55)] backdrop-blur-md transition-[opacity,translate] duration-150 ease-out starting:-translate-y-1 starting:opacity-0"
        >
          {NAV_MORE.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-silver transition-colors hover:bg-white/5 hover:text-chalk"
            >
              {l.label}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}
