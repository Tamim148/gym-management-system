'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Edit3, Trash2, Users } from 'lucide-react';
import { BUSINESS_RULES, BookingStatus } from '@vintage/shared';
import { formatBdt } from '@/lib/dal';
import type { TrainerSessionItem } from '@/lib/types';
import { SESSION_LABEL, SESSION_TONE, computeEarnings } from './trainer-utils';

type CalendarMode = 'DAY' | 'WEEK' | 'ALL';
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export function ScheduleTab({
  sessions,
  onEdit,
  onRemove,
}: {
  sessions: TrainerSessionItem[];
  onEdit: (s: TrainerSessionItem) => void;
  onRemove: (s: TrainerSessionItem) => void;
}) {
  const [mode, setMode] = useState<CalendarMode>('ALL');

  const visible = useMemo(() => {
    const active = sessions.filter((s) => !s.isCancelled);
    if (mode === 'DAY') {
      const today = new Date().toDateString();
      const todays = active.filter((s) => new Date(s.startTime).toDateString() === today);
      return todays.length > 0 ? todays : active;
    }
    if (mode === 'WEEK') return active.filter((s) => new Date(s.startTime).getTime() <= Date.now() + WEEK_MS);
    return active;
  }, [sessions, mode]);

  return (
    <section className="space-y-4">
      <div className="flex gap-2" role="group" aria-label="Range">
        {(['DAY', 'WEEK', 'ALL'] as const).map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={mode === m}
            onClick={() => setMode(m)}
            className={`min-h-11 rounded-xl border px-4 text-xs font-bold uppercase ${
              mode === m ? 'border-crimson bg-oxblood/50 text-chalk' : 'border-steel bg-iron text-chrome'
            }`}
          >
            {m === 'DAY' ? 'Today' : m === 'WEEK' ? 'This week' : 'All'}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="va-card p-8 text-center text-sm text-chrome">
          No sessions yet. Use <strong>New slot</strong> to publish one.
        </p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {visible.map((s) => (
            <li key={s.id} className={`rounded-2xl border p-4 ${SESSION_TONE[s.type]}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-chrome">
                    {SESSION_LABEL[s.type]} · {s.branchName} · {s.zoneName ?? 'Main zone'}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold uppercase">{s.title}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-silver">
                    <Clock className="h-3.5 w-3.5 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                    {new Date(s.startTime).toLocaleString()}
                  </p>
                </div>
                <p className="text-right tabular-nums">
                  <span className="block font-display text-2xl font-extrabold">
                    {s.confirmedCount}/{s.maxCapacity}
                  </span>
                  <span className="text-xs text-chrome">booked</span>
                </p>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(s)}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-steel bg-obsidian text-xs font-bold text-silver uppercase hover:border-crimson hover:text-chalk"
                >
                  <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(s)}
                  className="flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-access-denied/50 bg-access-denied/10 text-xs font-bold text-access-denied uppercase hover:bg-access-denied/20"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {s.confirmedCount > 0 ? 'Cancel' : 'Delete'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function RosterTab({
  sessions,
  onToggleAttendance,
}: {
  sessions: TrainerSessionItem[];
  onToggleAttendance: (bookingId: string, current: BookingStatus) => void;
}) {
  const [selectedId, setSelectedId] = useState('');
  const session = sessions.find((s) => s.id === selectedId) ?? sessions[0] ?? null;
  const attendees = session?.attendees ?? [];

  return (
    <section className="va-card space-y-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold uppercase">Class roster</h2>
        <label>
          <span className="sr-only">Session</span>
          <select className="va-field w-auto text-xs font-bold" value={session?.id ?? ''} onChange={(e) => setSelectedId(e.target.value)}>
            {sessions.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.confirmedCount}/{s.maxCapacity})
              </option>
            ))}
          </select>
        </label>
      </div>

      {session?.hasOutOfOrderEquipment ? (
        <p role="alert" className="flex items-center gap-2 rounded-xl border border-access-denied bg-access-denied/15 p-3 text-xs font-bold text-access-denied">
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          Equipment out of order in {session.zoneName}.
        </p>
      ) : null}

      {attendees.length === 0 ? (
        <p className="rounded-xl border border-dashed border-steel p-6 text-center text-xs text-chrome">
          No one booked yet. Members book from the member app.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {attendees.map((att) => {
            const attended = att.status === BookingStatus.ATTENDED;
            return (
              <li key={att.bookingId} className="flex items-center justify-between gap-3 rounded-xl border border-steel bg-obsidian p-3.5">
                <div>
                  <p className="font-bold text-chalk">{att.fullName}</p>
                  <p className="text-xs text-chrome">{att.phone} · {att.status}</p>
                </div>
                <button
                  type="button"
                  aria-pressed={attended}
                  onClick={() => onToggleAttendance(att.bookingId, att.status)}
                  className={`flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-xs font-bold uppercase ${
                    attended ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'border border-steel bg-iron text-silver hover:border-emerald-500'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  {attended ? 'Attended' : 'Mark attended'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function EarningsTab({ sessions }: { sessions: TrainerSessionItem[] }) {
  const e = useMemo(() => computeEarnings(sessions), [sessions]);
  return (
    <section className="grid gap-4 sm:grid-cols-3">
      <div className="va-card p-5">
        <p className="text-xs font-bold text-chrome">Sessions published</p>
        <p className="mt-2 font-display text-4xl font-extrabold tabular-nums">
          {e.totalSlots} <span className="text-lg text-chrome">({e.completedCount} done)</span>
        </p>
      </div>
      <div className="va-card p-5">
        <p className="text-xs font-bold text-chrome">Confirmed bookings</p>
        <p className="mt-2 flex items-center gap-2 font-display text-4xl font-extrabold text-amber-500 tabular-nums">
          <Users className="h-7 w-7" aria-hidden="true" />
          {e.bookings}
        </p>
      </div>
      <div className="va-card border-crimson/50 p-5">
        <p className="text-xs font-bold text-silver">
          Estimated payout ({BUSINESS_RULES.DEFAULT_TRAINER_COMMISSION_PCT}% split)
        </p>
        <p className="mt-2 font-display text-4xl font-extrabold text-emerald-500 tabular-nums">{formatBdt(e.commissionBdt)}</p>
        <p className="mt-1 text-xs text-chrome tabular-nums">Gross session value {formatBdt(e.grossBdt)}</p>
      </div>
    </section>
  );
}
