import Link from 'next/link';
import { Check } from 'lucide-react';
import { buttonClass } from '@/components/ui/Button';
import { formatBdt } from '@/lib/dal';
import type { MembershipPlanItem } from '@/lib/types';
import { INCLUDED_BENEFITS, PAYMENT_METHODS } from './content';

export function Plans({ plans }: { plans: MembershipPlanItem[] | null }) {
  return (
    <section id="memberships" className="scroll-mt-20 bg-black py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div data-reveal className="max-w-2xl">
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] text-chalk uppercase md:text-6xl">
            Pick your plan
          </h2>
          <p className="mt-4 text-lg text-silver">Prices in BDT. Pay with {PAYMENT_METHODS}.</p>
        </div>

        <div data-reveal aria-busy={plans === null} className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {plans === null
            ? [0, 1, 2, 3].map((i) => (
                <div key={i} className="h-72 animate-pulse rounded-2xl border border-steel bg-iron" aria-hidden="true" />
              ))
            : null}
          {plans?.map((plan) => {
            const featured = plan.roamingEnabled;
            return (
              <div
                key={plan.id}
                className={`flex flex-col rounded-2xl border p-6 ${
                  featured ? 'border-crimson bg-oxblood-deep/40' : 'border-steel bg-iron transition-colors duration-200 hover:border-chrome/60'
                }`}
              >
                <h3 className="font-display text-2xl leading-tight font-extrabold text-balance text-chalk uppercase">
                  {plan.name}
                </h3>
                {featured || plan.offPeakOnly ? (
                  <p className={`mt-2 text-xs font-bold uppercase tracking-wider ${featured ? 'text-crimson' : 'text-amber-500'}`}>
                    {featured ? 'All 3 clubs' : '1 PM–3 PM only'}
                  </p>
                ) : null}
                <p className="mt-6 font-display text-5xl font-extrabold text-chalk tabular-nums">
                  {formatBdt(plan.priceBdt)}
                </p>
                <p className="mt-1 text-sm text-chrome tabular-nums">
                  {plan.durationDays} days
                  {plan.sessionCredits ? ` · ${plan.sessionCredits} session credits` : ''}
                </p>
                <div className="mt-auto pt-8">
                  <Link
                    href={`/onboard?plan=${encodeURIComponent(plan.id)}`}
                    className={buttonClass(featured ? 'primary' : 'secondary', 'md', 'w-full')}
                  >
                    Choose plan
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 border-t border-steel pt-10">
          <h3 className="font-display text-3xl font-extrabold text-chalk uppercase">
            Every membership includes
          </h3>
          <ul className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {INCLUDED_BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 text-silver">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-crimson" strokeWidth={2} aria-hidden="true" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
