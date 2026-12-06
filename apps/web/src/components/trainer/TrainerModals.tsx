'use client';

import { useState, type FormEvent } from 'react';
import { AlertTriangle } from 'lucide-react';
import { SessionType, type CancelSessionDto, type CreateSessionDto, type UpdateSessionDto } from '@vintage/shared';
import { apiDelete, apiPatch, apiPost } from '@/lib/api';
import type { BranchItem, TrainerSessionItem } from '@/lib/types';
import { useAction, type Notify } from '@/lib/use-action';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SESSION_LABEL, toLocalDatetimeInput } from './trainer-utils';

const HOUR_MS = 60 * 60 * 1000;
const MIN_CANCEL_REASON = 5;

// Mount only while open so each opening starts from the session (or the defaults).
export function SlotModal({
  session,
  trainerId,
  branches,
  defaultBranchId,
  onClose,
  notify,
  onSaved,
}: {
  session: TrainerSessionItem | null;
  trainerId: string;
  branches: BranchItem[];
  defaultBranchId: string;
  onClose: () => void;
  notify: Notify;
  onSaved: () => void;
}) {
  const [branchId, setBranchId] = useState(session?.branchId ?? defaultBranchId);
  const [title, setTitle] = useState(session?.title ?? '1-on-1 Strength Coaching');
  const [type, setType] = useState<SessionType>(session?.type ?? SessionType.PERSONAL_TRAINING);
  const [zone, setZone] = useState(session?.zoneName ?? 'Free Weights Zone');
  const [start, setStart] = useState(() => toLocalDatetimeInput(session?.startTime ?? new Date(Date.now() + 24 * HOUR_MS).toISOString()));
  const [end, setEnd] = useState(() => toLocalDatetimeInput(session?.endTime ?? new Date(Date.now() + 25 * HOUR_MS).toISOString()));
  const [capacity, setCapacity] = useState(String(session?.maxCapacity ?? 1));
  const { pending, run } = useAction(notify);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const fields = {
      branchId,
      title: title.trim(),
      type,
      zoneName: zone.trim() || undefined,
      startTime: new Date(start).toISOString(),
      endTime: new Date(end).toISOString(),
      maxCapacity: Number(capacity),
    };
    const ok = await run(
      () =>
        session
          ? apiPatch(`/api/scheduling/sessions/${session.id}`, fields satisfies UpdateSessionDto)
          : apiPost('/api/scheduling/sessions', { ...fields, trainerId } satisfies CreateSessionDto),
      session ? 'Session updated.' : 'New slot published to the member schedule.',
      'Scheduling conflict or invalid time window.',
    );
    if (ok !== null) {
      onClose();
      onSaved();
    }
  };

  return (
    <Modal open onClose={onClose} title={session ? 'Edit slot' : 'New slot'} subtitle="Trainer and zone overlaps are checked automatically">
      <form onSubmit={submit} className="space-y-3.5">
        <label className="block">
          <span className="va-label">Title</span>
          <input className="va-field" required minLength={3} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="va-label">Branch</span>
            <select className="va-field" value={branchId} onChange={(e) => setBranchId(e.target.value)}>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.code} · {b.name}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="va-label">Type</span>
            <select className="va-field" value={type} onChange={(e) => setType(e.target.value as SessionType)}>
              {Object.values(SessionType).map((t) => (
                <option key={t} value={t}>{SESSION_LABEL[t]}</option>
              ))}
            </select>
          </label>
          <label>
            <span className="va-label">Zone</span>
            <input className="va-field" value={zone} onChange={(e) => setZone(e.target.value)} />
          </label>
          <label>
            <span className="va-label">Max capacity</span>
            <input className="va-field font-bold" type="number" min={1} max={100} required value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          </label>
          <label>
            <span className="va-label">Starts</span>
            <input className="va-field text-xs" type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} />
          </label>
          <label>
            <span className="va-label">Ends</span>
            <input className="va-field text-xs" type="datetime-local" required value={end} onChange={(e) => setEnd(e.target.value)} />
          </label>
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? 'Saving…' : session ? 'Update slot' : 'Create slot'}
        </Button>
      </form>
    </Modal>
  );
}

export function CancelSessionModal({
  session,
  onClose,
  notify,
  onCancelled,
}: {
  session: TrainerSessionItem;
  onClose: () => void;
  notify: Notify;
  onCancelled: () => void;
}) {
  const [reason, setReason] = useState('');
  const { pending, run } = useAction(notify);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: CancelSessionDto = { reason: reason.trim() };
    const ok = await run(
      () => apiDelete(`/api/scheduling/sessions/${session.id}`, payload),
      'Session cancelled. Credits refunded and members notified.',
      'Cancellation failed.',
    );
    if (ok !== null) {
      onClose();
      onCancelled();
    }
  };

  return (
    <Modal open onClose={onClose} title="Cancel booked slot" subtitle={`${session.confirmedCount} member(s) booked: credits are refunded and they get an apology alert`}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="va-label">Reason (at least {MIN_CANCEL_REASON} characters)</span>
          <textarea className="va-field" required minLength={MIN_CANCEL_REASON} rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Coach emergency, equipment safety maintenance…" />
        </label>
        <button
          type="submit"
          disabled={pending || reason.trim().length < MIN_CANCEL_REASON}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-access-denied text-sm font-bold text-white uppercase hover:bg-red-600 disabled:opacity-50"
        >
          <AlertTriangle className="h-4 w-4" aria-hidden="true" />
          {pending ? 'Cancelling…' : 'Cancel & refund credits'}
        </button>
      </form>
    </Modal>
  );
}
