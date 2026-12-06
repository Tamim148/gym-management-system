import Image from 'next/image';
import Link from 'next/link';
import { Clock, MapPin } from 'lucide-react';
import { BRANCH_CODES } from '@vintage/shared';
import { buttonClass } from '@/components/ui/Button';
import type { BranchItem } from '@/lib/types';
import { BRANCH_IMAGES, DEFAULT_STAFFED_HOURS, occupancyPct } from './content';

export function Locations({ branches }: { branches: BranchItem[] }) {
  return (
    <section id="locations" className="scroll-mt-20 bg-black py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] text-chalk uppercase md:text-6xl">
            Find your club
          </h2>
          <p className="mt-4 text-lg text-silver">
            Start at a home club, or roam all three with one card.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-3">
          {branches.map((branch) => {
            const pct = occupancyPct(branch.currentOccupancy, branch.maxOccupancy);
            const photo = BRANCH_IMAGES[branch.code] ?? BRANCH_IMAGES[BRANCH_CODES.GULSHAN];
            return (
              <article key={branch.id} className="group flex flex-col">
                <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-iron">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black via-black/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <h3 className="font-display text-4xl leading-none font-extrabold text-chalk uppercase">
                      {branch.name}
                    </h3>
                    <p className="mt-3 flex items-start gap-2 text-sm text-silver">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                      {branch.address}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-start justify-between gap-4">
                    <dt className="flex shrink-0 items-center gap-2 whitespace-nowrap text-chrome">
                      <Clock className="h-4 w-4 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                      Staffed hours
                    </dt>
                    <dd className="text-right font-semibold text-silver">
                      {branch.staffedHours ?? DEFAULT_STAFFED_HOURS}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-chrome">On the floor now</dt>
                    <dd className="font-semibold text-chalk tabular-nums">
                      {branch.currentOccupancy} / {branch.maxOccupancy} ({pct}%)
                    </dd>
                  </div>
                  {branch.coaches?.length ? (
                    <div className="border-t border-steel pt-3">
                      <dt className="sr-only">Coaches</dt>
                      {branch.coaches.map((coach) => (
                        <dd key={coach.id} className="flex justify-between gap-4 py-0.5">
                          <span className="font-semibold text-chalk">{coach.fullName}</span>
                          <span className="text-right text-chrome">{coach.specialty}</span>
                        </dd>
                      ))}
                    </div>
                  ) : null}
                </dl>

                <div className="mt-6 grid grid-cols-2 gap-2">
                  <Link
                    href={`/onboard?branch=${encodeURIComponent(branch.code)}`}
                    className={buttonClass('primary')}
                  >
                    Join here
                  </Link>
                  <a href="#free-pass" className={buttonClass('secondary')}>
                    Free pass
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
