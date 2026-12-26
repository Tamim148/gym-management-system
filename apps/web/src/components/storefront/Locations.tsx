import Image from 'next/image';
import Link from 'next/link';
import { Clock, MapPin } from 'lucide-react';
import { BRANCH_CODES } from '@vintage/shared';
import { buttonClass, CtaArrow } from '@/components/ui/Button';
import type { BranchItem } from '@/lib/types';
import { BRANCH_IMAGES, CLUBS, DEFAULT_STAFFED_HOURS, occupancyPct } from './content';

// Hover-capable screens: photos rest dark and desaturated, then light up on the hovered or focused club.
// Touch screens never hover, so they always get the lit state.
const PHOTO =
  'object-cover brightness-75 transition-[filter,scale] duration-700 ease-out-expo ' +
  '[@media(hover:hover)]:brightness-[.45] [@media(hover:hover)]:grayscale-[.5] [@media(hover:hover)]:motion-safe:scale-[1.06] ' +
  'group-hover:brightness-[.85] group-hover:grayscale-0 group-hover:scale-100 ' +
  'group-focus-within:brightness-[.85] group-focus-within:grayscale-0 group-focus-within:scale-100';

export function Locations({ branches }: { branches: BranchItem[] }) {
  return (
    <section id="locations" className="scroll-mt-20 bg-black py-20 md:py-28">
      {/* shortcut: max-w-5xl keeps the 172px source photos under ~2.5x; widen once originals arrive. */}
      <div className="mx-auto max-w-5xl px-4 md:px-6">
        <div data-reveal className="max-w-2xl">
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] text-chalk uppercase md:text-6xl">
            Find your club
          </h2>
          <p className="mt-4 text-lg text-silver">Start at a home club, or roam all three with one card.</p>
        </div>

        <div data-reveal className="mt-12 flex flex-col gap-3 lg:h-[34rem] lg:flex-row">
          {branches.map((branch) => {
            const pct = occupancyPct(branch.currentOccupancy, branch.maxOccupancy);
            const club = CLUBS.find((c) => c.code === branch.code);
            const photo = BRANCH_IMAGES[branch.code] ?? BRANCH_IMAGES[BRANCH_CODES.GULSHAN];
            return (
              <article
                key={branch.id}
                className="group va-grain relative flex min-h-[30rem] min-w-0 flex-1 flex-col justify-end overflow-hidden rounded-2xl border border-white/10 bg-iron transition-[flex-grow] duration-700 ease-out-expo motion-reduce:transition-none lg:min-h-0 lg:hover:grow-[1.6] lg:focus-within:grow-[1.6]"
              >
                <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 432px, 100vw" className={PHOTO} />
                <div className="absolute inset-0 bg-linear-to-t from-black via-black/55 to-transparent" />

                <div className="relative z-[2] p-5">
                  <h3 className="font-display text-3xl leading-none font-extrabold text-balance text-chalk uppercase">
                    {branch.name}
                  </h3>
                  <p className="mt-2 flex items-start gap-2 text-sm text-silver">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                    {branch.address}
                  </p>

                  <div className="mt-4">
                    <p className="flex items-baseline justify-between text-xs text-chrome">
                      On the floor now
                      <span className="font-bold text-chalk tabular-nums">
                        {branch.currentOccupancy} / {branch.maxOccupancy}
                      </span>
                    </p>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/15" role="meter" aria-label={`${branch.name} occupancy`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-crimson" style={{ width: `${pct}%` }} />
                    </div>
                  </div>

                  <p className="mt-3 flex items-start gap-2 text-xs text-silver">
                    <Clock className="mt-px h-3.5 w-3.5 shrink-0 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                    {branch.staffedHours ?? DEFAULT_STAFFED_HOURS}
                  </p>
                  {branch.coaches?.length ? (
                    <p className="mt-1.5 text-xs text-chrome">
                      <span className="sr-only">Coaches: </span>
                      {branch.coaches.map((c) => c.fullName).join(' · ')}
                    </p>
                  ) : null}

                  {club ? (
                    <Link
                      href={`/clubs/${club.slug}`}
                      className={buttonClass('secondary', 'md', 'mt-5 w-full border-white/40 bg-black/60 px-2 text-xs whitespace-nowrap')}
                    >
                      Walk the floor
                      <CtaArrow />
                    </Link>
                  ) : null}

                  <div className={`grid grid-cols-2 gap-2 ${club ? 'mt-2' : 'mt-5'}`}>
                    <Link href={`/onboard?branch=${encodeURIComponent(branch.code)}`} className={buttonClass('primary', 'md', 'px-2 text-xs whitespace-nowrap')}>
                      Join here
                    </Link>
                    <a href="#free-pass" className={buttonClass('secondary', 'md', 'border-white/25 bg-black/40 px-2 text-xs whitespace-nowrap')}>
                      Free pass
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
