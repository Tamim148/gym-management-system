import Link from 'next/link';
import { CtaArrow } from '@/components/ui/Button';
import { BrandCrest } from '@/components/ui/BrandCrest';
import type { BranchItem } from '@/lib/types';
import { VALUE_POINTS } from './content';

export function ClosingCta() {
  return (
    <section className="bg-crimson text-white">
      <div data-reveal className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 md:flex-row md:items-end md:px-6 md:py-20">
        <h2 className="font-display text-6xl leading-[0.88] font-extrabold tracking-[-0.02em] uppercase md:text-8xl">
          Ready to
          <br />
          train?
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/onboard"
            className="group inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-black px-8 text-base font-bold tracking-wider text-white uppercase transition-[background-color,translate,scale,box-shadow] duration-150 ease-out hover:bg-zinc-900 hover:shadow-[0_14px_28px_-14px_rgb(0_0_0/0.8)] motion-safe:hover:-translate-y-px motion-safe:active:scale-[0.97]"
          >
            Become a member
            <CtaArrow />
          </Link>
          <a
            href="#locations"
            className="inline-flex min-h-[52px] items-center rounded-xl border-2 border-white/70 px-8 text-base font-bold tracking-wider text-white uppercase transition-[background-color,scale] duration-150 ease-out hover:bg-white/10 motion-safe:active:scale-[0.97]"
          >
            Find a club
          </a>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter({ branches }: { branches: BranchItem[] }) {
  return (
    <footer id="contact" className="scroll-mt-20 bg-black pb-24 md:pb-10">
      <div className="border-b border-steel">
        <ul className="mx-auto flex max-w-7xl flex-wrap justify-between gap-x-6 gap-y-2 px-4 py-5 font-display text-sm font-bold tracking-[0.15em] text-silver uppercase md:px-6">
          {VALUE_POINTS.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4 md:px-6">
        <div className="flex items-start gap-3">
          <BrandCrest size={44} />
          <p className="font-display text-xl leading-tight font-extrabold text-chalk uppercase">
            Vintage Aesthetics Gym
          </p>
        </div>
        <div className="md:col-span-2">
          <p className="text-sm font-bold text-chalk">Clubs</p>
          <ul className="mt-3 space-y-2 text-sm text-chrome">
            {branches.map((b) => (
              <li key={b.id}>
                <span className="font-semibold text-silver">{b.name}</span> · {b.address}
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer">
          <p className="text-sm font-bold text-chalk">Links</p>
          <ul className="mt-3 space-y-2 text-sm text-chrome">
            <li><Link href="/login" className="hover:text-chalk">Member & staff login</Link></li>
            <li><Link href="/onboard" className="hover:text-chalk">Join online</Link></li>
            <li><Link href="/simulator" className="hover:text-chalk">Hardware simulator</Link></li>
            <li><Link href="/dev-inbox" className="hover:text-chalk">Dev inbox</Link></li>
          </ul>
        </nav>
      </div>
      <p className="mx-auto max-w-7xl px-4 text-xs text-chrome md:px-6">
        © {new Date().getFullYear()} Vintage Aesthetics Gym · Dhaka
      </p>
    </footer>
  );
}
