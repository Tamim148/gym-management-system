'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/Button';
import { apiGet } from '@/lib/api';
import type { BranchItem } from '@/lib/types';
import { BusyHours, type BusyHoursData } from './BusyHours';
import { ClosingCta, SiteFooter } from './Closing';
import { ClubWalk } from './ClubWalk';
import type { Club } from './content';
import { FreePass } from './FreePass';
import { useReveal } from './hooks';
import { SiteHeader } from './SiteHeader';
import { useStorefrontData } from './useStorefrontData';

interface TimetableItem {
  id: string;
  title: string;
  trainerName: string | null;
  zoneName: string | null;
  startTime: string;
  endTime: string;
  spotsLeft: number;
}

/** undefined while loading, null when the request failed. */
type Loaded<T> = T | null | undefined;

const DHAKA = 'Asia/Dhaka';
const dayKey = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: DHAKA });
const clock = (iso: string) => new Date(iso).toLocaleTimeString('en-US', { timeZone: DHAKA, hour: 'numeric', minute: '2-digit' });

export function ClubPage({ club }: { club: Club }) {
  const { branches, live } = useStorefrontData();
  const branch = branches.find((b) => b.code === club.code) ?? branches[0];
  const [busy, setBusy] = useState<Loaded<BusyHoursData>>();
  const [classes, setClasses] = useState<Loaded<TimetableItem[]>>();
  useReveal();

  useEffect(() => {
    let mounted = true;
    void apiGet<BusyHoursData>(`/api/branches/${branch.id}/busy-hours`)
      .catch(() => null)
      .then((res) => mounted && setBusy(res));
    void apiGet<TimetableItem[]>(`/api/scheduling/timetable?branchId=${branch.id}`)
      .catch(() => null)
      .then((res) => mounted && setClasses(res));
    return () => {
      mounted = false;
    };
  }, [branch.id]);

  return (
    <div className="min-h-screen bg-black text-chalk">
      <SiteHeader />
      <main>
        <ClubWalk club={club} branch={branch} live={live} />

        <Section id="busy-hours" title="When it's quiet" intro="Pick a day and see how the floor fills up, hour by hour.">
          {busy === undefined ? (
            <div className="h-96 animate-pulse rounded-2xl bg-iron" aria-hidden="true" />
          ) : busy?.days ? (
            <BusyHours data={{ ...busy, days: busy.days }} />
          ) : (
            <Note>
              {busy
                ? 'There are not enough visits on record yet to show a pattern. This fills in as members use the gate.'
                : "Busy hours can't be loaded right now. Try again in a minute."}
            </Note>
          )}
        </Section>

        <Section id="classes" title="Classes this week" intro="Group classes at this club over the next seven days.">
          {classes === undefined ? (
            <div className="h-64 animate-pulse rounded-2xl bg-iron" aria-hidden="true" />
          ) : classes?.length ? (
            <Timetable items={classes} />
          ) : (
            <Note>
              {classes
                ? 'No group classes are scheduled for the next seven days. The floor is open as usual.'
                : "The timetable can't be loaded right now. Try again in a minute."}
            </Note>
          )}
        </Section>

        {branch.coaches?.length ? <Coaches coaches={branch.coaches} /> : null}
        <Directions club={club} branch={branch} />
        <FreePass branches={branches} club={branch} />
        <ClosingCta />
      </main>
      <SiteFooter branches={branches} />
    </div>
  );
}

function Section({ id, title, intro, children }: { id: string; title: string; intro: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-b border-steel py-20 md:py-28">
      <div data-reveal className="mx-auto max-w-7xl px-4 md:px-6">
        <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] uppercase md:text-6xl">{title}</h2>
        <p className="mt-4 text-lg text-silver">{intro}</p>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}

function Note({ children }: { children: ReactNode }) {
  return <p className="max-w-xl text-lg text-chrome">{children}</p>;
}

function Timetable({ items }: { items: TimetableItem[] }) {
  const days = new Map<string, TimetableItem[]>();
  for (const item of items) {
    const key = dayKey(new Date(item.startTime));
    days.set(key, [...(days.get(key) ?? []), item]);
  }
  const today = dayKey(new Date());
  const tomorrow = dayKey(new Date(Date.now() + 24 * 60 * 60 * 1000));

  return (
    <>
      {[...days].map(([key, list]) => (
        <div key={key} className="grid gap-x-8 border-t border-steel py-6 md:grid-cols-12">
          <h3 className="font-display text-3xl font-extrabold uppercase md:col-span-4">
            {key === today
              ? 'Today'
              : key === tomorrow
                ? 'Tomorrow'
                : new Date(list[0].startTime).toLocaleDateString('en-GB', { timeZone: DHAKA, weekday: 'long', day: 'numeric', month: 'short' })}
          </h3>
          <ul className="divide-y divide-steel md:col-span-8">
            {list.map((c) => (
              <li key={c.id} className="grid grid-cols-[5.5rem_1fr_auto] items-baseline gap-x-4 py-4 first:max-md:mt-2 md:first:pt-1">
                <span className="font-bold tabular-nums">{clock(c.startTime)}</span>
                <span>
                  <span className="block font-bold">{c.title}</span>
                  <span className="mt-0.5 block text-sm text-chrome">
                    {[c.trainerName, c.zoneName, `until ${clock(c.endTime)}`].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className={`text-sm tabular-nums ${c.spotsLeft ? 'text-silver' : 'text-chrome'}`}>
                  {c.spotsLeft ? `${c.spotsLeft} ${c.spotsLeft === 1 ? 'spot' : 'spots'} left` : 'Full'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link href="/login" className={buttonClass('secondary', 'md', 'mt-4 px-6')}>
        Log in to book
      </Link>
    </>
  );
}

function Coaches({ coaches }: { coaches: NonNullable<BranchItem['coaches']> }) {
  return (
    <section id="coaches" className="scroll-mt-20 border-b border-steel py-20 md:py-28">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 md:grid-cols-12 md:px-6">
        <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] uppercase md:col-span-4 md:text-6xl">
          Who&apos;s coaching
        </h2>
        <ul className="space-y-8 md:col-span-8">
          {coaches.map((c) => (
            <li key={c.id}>
              <p className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] text-balance uppercase md:text-8xl">{c.fullName}</p>
              <p className="mt-2 text-lg text-silver">{c.specialty.split(',').map((s) => s.trim()).join(', ')}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Directions({ club, branch }: { club: Club; branch: BranchItem }) {
  return (
    <section id="directions" className="relative isolate flex min-h-[44rem] scroll-mt-20 items-end overflow-hidden md:min-h-[40rem] md:items-center">
      <picture className="absolute inset-0 -z-20">
        <source media="(min-width: 768px)" srcSet={`/images/clubs/${club.slug}-map-wide.jpg`} />
        {/* eslint-disable-next-line @next/next/no-img-element -- art-directed map crop */}
        <img
          src={`/images/clubs/${club.slug}-map-tall.jpg`}
          alt={`Street map around ${branch.address}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top md:object-right"
        />
      </picture>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black from-30% to-transparent to-65% md:bg-linear-to-r md:from-black/95 md:from-20% md:to-60%" aria-hidden="true" />

      <div className="mx-auto w-full max-w-7xl px-4 pt-20 pb-14 md:px-6">
        <div data-reveal className="max-w-md">
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] uppercase md:text-6xl">Find us</h2>
          <p className="mt-4 text-lg text-chalk">{branch.address}</p>
          <p className="mt-1 text-silver">{club.mapNote}</p>
          {/* shortcut: a street address search, because the exact pin is not confirmed; switch to coordinates once the gym gives them. */}
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(branch.address)}`}
            target="_blank"
            rel="noreferrer"
            className={buttonClass('primary', 'lg', 'mt-6 px-8')}
          >
            Get directions
          </a>
        </div>
      </div>
      <p className="absolute right-3 bottom-2 text-xs text-chrome max-md:left-4">
        © <a className="underline" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors, ©{' '}
        <a className="underline" href="https://openmaptiles.org/" target="_blank" rel="noreferrer">OpenMapTiles</a>
      </p>
    </section>
  );
}
