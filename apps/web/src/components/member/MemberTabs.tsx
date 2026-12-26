'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Award, CheckCircle2, Clock, Flame, KeyRound, LogOut, QrCode, Snowflake, Users } from 'lucide-react';
import { BookingStatus, SessionType, type AuthUserProfile } from '@vintage/shared';
import { formatBdt } from '@/lib/dal';
import type { TrainerSessionItem } from '@/lib/types';
import { MetallicQrPassCard } from '@/components/cards/MetallicQrPassCard';
import { Button } from '@/components/ui/Button';
import { FestivalBanner } from '@/components/ui/FestivalBanner';
import { PaymentStatusBadge } from '@/components/ui/StatusBadge';
import type { MemberData } from './useMemberData';

const CROWD = [
  { min: 75, label: 'Peak', bar: 'bg-crimson', text: 'text-crimson' },
  { min: 40, label: 'Moderate', bar: 'bg-amber-500', text: 'text-amber-400' },
  { min: 0, label: 'Quiet', bar: 'bg-emerald-500', text: 'text-emerald-400' },
];

export function HomeTab({
  user,
  data,
  onOpenPass,
  onBrowse,
  onClaimOffer,
}: {
  user: AuthUserProfile;
  data: MemberData;
  onOpenPass: () => void;
  onBrowse: () => void;
  onClaimOffer: () => void;
}) {
  const b = data.activeBranch;
  const pct = b && b.maxOccupancy ? Math.min(100, Math.round((b.currentOccupancy / b.maxOccupancy) * 100)) : 0;
  const crowd = CROWD.find((c) => pct >= c.min)!;
  const next = data.sessions.find(
    (s) => !s.isCancelled && (s.myBookingStatus === BookingStatus.CONFIRMED || s.myBookingStatus === BookingStatus.WAITLISTED),
  );
  const homeBranchId = user.homeBranchId;
  const offer = data.campaigns.find((c) => !c.branchId || c.branchId === homeBranchId);

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-2xl border border-steel bg-iron">
        <div className="relative h-36 overflow-hidden">
          <Image src="/images/strength-station.jpg" alt="" fill sizes="(min-width: 672px) 672px, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-iron via-iron/60 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 px-5 pb-3">
            <h2 className="font-display text-2xl font-extrabold uppercase">{b?.name ?? 'Your club'}</h2>
            <span className={`text-sm font-bold tabular-nums ${crowd.text}`}>
              {crowd.label} · {pct}%
            </span>
          </div>
        </div>
        <div className="space-y-4 p-5">
          <div>
            <div className="h-2.5 overflow-hidden rounded-full bg-obsidian" role="meter" aria-label="Floor occupancy" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className={`h-full rounded-full ${crowd.bar}`} style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-xs text-chrome tabular-nums">
              {b?.currentOccupancy ?? 0} of {b?.maxOccupancy ?? 0} members on the floor right now
            </p>
          </div>
          <Button onClick={onOpenPass} className="w-full">
            <QrCode className="h-4 w-4" aria-hidden="true" />
            Open gate pass
          </Button>
        </div>
      </section>

      {offer ? <FestivalBanner title={offer.name} code={offer.promoCode} onClaim={onClaimOffer} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="va-card p-4">
          <p className="flex items-center justify-between text-xs font-bold text-chrome">
            Iron points
            <Award className="h-5 w-5 text-silver" strokeWidth={1.75} aria-hidden="true" />
          </p>
          <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">{user.loyaltyPoints}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-amber-400 tabular-nums">
            <Flame className="h-4 w-4" aria-hidden="true" />
            Consistency {Math.round(user.healthScore)}%
          </p>
        </section>
        <section className="va-card p-4">
          <p className="text-xs font-bold text-chrome">Next session</p>
          {next ? (
            <div className="mt-2 space-y-1">
              <p className="font-display text-xl font-bold uppercase">{next.title}</p>
              <p className="text-xs text-silver">
                {next.trainerName} · {new Date(next.startTime).toLocaleString()}
              </p>
              <p className="text-xs font-bold text-emerald-400">{next.myBookingStatus}</p>
            </div>
          ) : (
            <div className="mt-2 space-y-2">
              <p className="text-xs text-chrome">Nothing booked yet.</p>
              <Button variant="secondary" size="sm" onClick={onBrowse}>Browse classes</Button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'PT', label: '1-on-1 PT' },
  { id: 'GROUP', label: 'Group' },
  { id: 'OFF_PEAK', label: 'Off-peak deals' },
] as const;
type Filter = (typeof FILTERS)[number]['id'];

const matches = (s: TrainerSessionItem, f: Filter) =>
  !s.isCancelled &&
  (f === 'ALL' ||
    (f === 'PT' && s.type === SessionType.PERSONAL_TRAINING) ||
    (f === 'GROUP' && s.type === SessionType.GROUP_CLASS) ||
    (f === 'OFF_PEAK' && s.isOffPeakDeal));

export function ScheduleTab({
  data,
  pending,
  onBook,
  onCancel,
}: {
  data: MemberData;
  pending: boolean;
  onBook: (sessionId: string) => void;
  onCancel: (bookingId: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>('ALL');
  const list = useMemo(() => data.sessions.filter((s) => matches(s, filter)), [data.sessions, filter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter sessions">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`min-h-11 rounded-xl border px-3.5 text-xs font-bold uppercase ${
              filter === f.id ? 'border-crimson bg-crimson text-white' : 'border-steel bg-iron text-chrome hover:text-chalk'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="va-card p-6 text-center text-sm text-chrome">No sessions match at {data.activeBranch?.name}.</p>
      ) : (
        <ul className="space-y-3">
          {list.map((s) => {
            const full = s.confirmedCount >= s.maxCapacity;
            return (
              <li key={s.id} className="va-card p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-chrome uppercase">
                      {s.type.replace('_', ' ')}
                      {s.isOffPeakDeal ? (
                        <span className="text-amber-400"> · Off-peak {s.offPeakPriceBdt ? formatBdt(s.offPeakPriceBdt) : '25% off'}</span>
                      ) : null}
                    </p>
                    <h3 className="mt-1 font-display text-2xl font-bold uppercase">{s.title}</h3>
                    <p className="text-xs text-chrome">{s.trainerName} · {s.zoneName ?? 'Main floor'}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-silver">
                      <Clock className="h-3.5 w-3.5 text-crimson" aria-hidden="true" />
                      {new Date(s.startTime).toLocaleString()}
                    </p>
                  </div>
                  <p className="text-right tabular-nums">
                    <span className="block font-display text-xl font-extrabold">{s.confirmedCount}/{s.maxCapacity}</span>
                    <span className="text-xs text-chrome">{s.waitlistCount > 0 ? `${s.waitlistCount} waitlisted` : 'spots'}</span>
                  </p>
                </div>
                <div className="mt-4">
                  {s.myBookingId ? (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => onCancel(s.myBookingId!)}
                      className="flex min-h-12 w-full items-center justify-center rounded-xl border border-access-denied/60 bg-access-denied/10 text-xs font-bold text-access-denied uppercase hover:bg-access-denied/20 disabled:opacity-50"
                    >
                      Cancel {s.myBookingStatus?.toLowerCase()} booking
                    </button>
                  ) : full ? (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => onBook(s.id)}
                      className="flex min-h-12 w-full items-center justify-center rounded-xl border border-amber-500 bg-amber-500/20 text-xs font-bold text-amber-400 uppercase hover:bg-amber-500/30 disabled:opacity-50"
                    >
                      Join waitlist
                    </button>
                  ) : (
                    <Button disabled={pending} onClick={() => onBook(s.id)} className="w-full">Book</Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function PassTab({ user, data, onLockerTap }: { user: AuthUserProfile; data: MemberData; onLockerTap: (id: string) => void }) {
  const mine = data.lockers.find((l) => l.assignedUserId === user.id);
  return (
    <div className="space-y-5">
      <MetallicQrPassCard
        userId={user.id}
        memberName={user.fullName}
        branchName={data.activeBranch?.name ?? user.branchName}
        planName={data.membership?.planName ?? 'Vintage Member'}
      />
      <section className="va-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold uppercase">
            <KeyRound className="h-5 w-5 text-crimson" aria-hidden="true" />
            Smart locker
          </h2>
          <span className="text-xs font-bold text-chrome">
            {mine ? <span className="text-emerald-400">Yours: {mine.lockerNumber}</span> : 'Tap a free locker'}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          {data.lockers.map((l) => {
            const isMine = l.assignedUserId === user.id;
            const taken = Boolean(l.assignedUserId) && !isMine;
            return (
              <button
                key={l.id}
                type="button"
                disabled={taken}
                onClick={() => onLockerTap(l.id)}
                className={`flex min-h-14 flex-col items-center justify-center rounded-xl border p-2 text-xs font-bold transition-colors ${
                  isMine ? 'border-crimson bg-oxblood/50' : taken ? 'border-steel bg-obsidian text-zinc-600 opacity-60' : 'border-steel bg-obsidian text-silver hover:border-crimson'
                }`}
              >
                {l.lockerNumber}
                <span className="text-xs font-semibold uppercase">{isMine ? 'Release' : taken ? 'In use' : 'Free'}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function WorkoutsTab({ data }: { data: MemberData }) {
  const visits = data.profile?.recentAttendance ?? [];
  return (
    <section className="va-card p-5">
      <h2 className="font-display text-2xl font-bold uppercase">Check-ins</h2>
      <p className="mt-1 text-xs text-chrome">Your recent verified gate entries.</p>
      {visits.length === 0 ? (
        <p className="mt-4 text-xs text-chrome">No check-ins yet. Scan your pass at the gate to see your visits here.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {visits.map((v) => (
            <li key={v.id} className="flex items-center justify-between rounded-xl border border-steel bg-obsidian px-4 py-3 text-xs">
              <span className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                {v.entryStatus}
              </span>
              <span className="text-chrome tabular-nums">{new Date(v.scannedAt).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ProfileTab({
  user,
  data,
  onRenew,
  onFreeze,
  onLogout,
}: {
  user: AuthUserProfile;
  data: MemberData;
  onRenew: () => void;
  onFreeze: () => void;
  onLogout: () => void;
}) {
  const m = data.membership;
  return (
    <div className="space-y-4">
      <section className="va-card space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold uppercase">{user.fullName}</h2>
            <p className="text-xs text-chrome">{user.email ?? user.phone} · {user.status}</p>
          </div>
          {m?.paymentStatus ? <PaymentStatusBadge status={m.paymentStatus} /> : null}
        </div>
        {m ? (
          <div className="rounded-xl border border-steel bg-obsidian p-4 text-xs">
            <p className="font-bold uppercase">{m.planName}</p>
            <p className="mt-1 text-chrome">Valid until {new Date(m.endDate).toLocaleDateString()}</p>
            {m.dueAmountBdt > 0 ? (
              <p className="mt-1 font-bold text-access-denied tabular-nums">Due {formatBdt(m.dueAmountBdt)}</p>
            ) : null}
          </div>
        ) : null}
        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button onClick={onRenew}>Renew or upgrade</Button>
          <Button variant="secondary" disabled={!m} onClick={onFreeze}>
            <Snowflake className="h-4 w-4" aria-hidden="true" />
            Freeze
          </Button>
        </div>
      </section>

      <section className="va-card p-5">
        <h3 className="flex items-center gap-2 font-display text-xl font-bold uppercase">
          <Users className="h-5 w-5 text-crimson" aria-hidden="true" />
          Family accounts (15% off)
        </h3>
        {data.family.length === 0 ? (
          <p className="mt-2 text-xs text-chrome">No linked family members.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {data.family.map((d) => (
              <li key={d.id} className="flex items-center justify-between rounded-xl border border-steel bg-obsidian px-3.5 py-2.5 text-xs">
                <span className="font-bold">{d.fullName}</span>
                <span className="text-chrome">{d.phone}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Button variant="secondary" onClick={onLogout} className="w-full text-xs">
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Sign out & clear offline pass
      </Button>
    </div>
  );
}
