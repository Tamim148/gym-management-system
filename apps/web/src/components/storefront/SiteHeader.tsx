'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { BrandCrest } from '@/components/ui/BrandCrest';
import { buttonClass } from '@/components/ui/Button';
import { NAV_LINKS } from './content';

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Clear over the hero; turns solid once the page moves so links stay readable over content.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = scrolled || open;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 border-b transition-[background-color,border-color,backdrop-filter] duration-200 ease-out ${
        solid ? 'border-white/10 bg-black/85 backdrop-blur-md' : 'border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Vintage Aesthetics Gym home">
          <BrandCrest size={42} priority />
          <span className="font-display text-xl font-extrabold uppercase tracking-wide text-chalk">
            Vintage Aesthetics
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-silver lg:flex" aria-label="Main">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="relative py-1 transition-colors hover:text-chalk after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-crimson after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <Link href="/login" className={buttonClass('ghost', 'sm')}>
            Login
          </Link>
          <Link href="/onboard" className={buttonClass('primary', 'sm', 'px-5')}>
            Join Now
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="flex h-12 w-12 items-center justify-center rounded-xl border border-steel text-chalk lg:hidden"
        >
          {open ? <X className="h-5 w-5" strokeWidth={1.75} /> : <Menu className="h-5 w-5" strokeWidth={1.75} />}
        </button>
      </div>

      {open ? (
        <div className="border-t border-steel bg-black px-4 pb-5 lg:hidden">
          <nav className="flex flex-col text-base font-semibold text-silver" aria-label="Main">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="border-b border-steel py-3.5 hover:text-chalk"
              >
                {l.label}
              </a>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link href="/login" className={buttonClass('secondary')}>
              Login
            </Link>
            <Link href="/onboard" className={buttonClass('primary')}>
              Join Now
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
