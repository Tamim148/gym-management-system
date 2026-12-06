'use client';

import { useState, type FormEvent } from 'react';
import { AlertTriangle, CreditCard, UserCheck, UserPlus } from 'lucide-react';
import {
  BUSINESS_RULES,
  PaymentMethod,
  type ManualOverrideDto,
  type MemberQuickProfile,
  type OnboardMemberDto,
  type ReplaceCardDto,
  type SettleDueDto,
} from '@vintage/shared';
import { apiPost } from '@/lib/api';
import type { BranchItem } from '@/lib/types';
import { useAction, type Notify } from '@/lib/use-action';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { RECEPTION_PAYMENT_OPTIONS } from './desk-utils';

// Mount these only while open (`{open && <X />}`) so each opening starts with a fresh form.

interface BaseProps {
  onClose: () => void;
  notify: Notify;
}

export function SettleDueModal({
  profile,
  onClose,
  notify,
  onDone,
}: BaseProps & { profile: MemberQuickProfile; onDone: () => void }) {
  const sub = profile.subscription;
  const [amount, setAmount] = useState(String(sub?.dueAmountBdt ?? ''));
  const [method, setMethod] = useState<SettleDueDto['paymentMethod']>(PaymentMethod.CASH);
  const { pending, run } = useAction(notify);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!sub) return;
    const payload: SettleDueDto = {
      paymentMethod: method,
      ...(Number(amount) > 0 ? { amountBdt: Number(amount) } : {}),
    };
    const ok = await run(
      () => apiPost(`/api/billing/subscriptions/${sub.id}/settle-due`, payload),
      'Due settled and ledger updated.',
      'Unable to settle due balance.',
    );
    if (ok !== null) {
      onClose();
      onDone();
    }
  };

  return (
    <Modal open onClose={onClose} title="Collect overdue balance" subtitle={`Member: ${profile.fullName}`}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="va-label">Amount (BDT)</span>
          <input className="va-field text-base font-bold" type="number" required min={1} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </label>
        <label className="block">
          <span className="va-label">Payment channel</span>
          <select className="va-field" value={method} onChange={(e) => setMethod(e.target.value as SettleDueDto['paymentMethod'])}>
            {RECEPTION_PAYMENT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
            <option value={PaymentMethod.MOCK_CARD}>Online card</option>
          </select>
        </label>
        <Button type="submit" variant="success" disabled={pending} className="w-full">
          <UserCheck className="h-5 w-5" aria-hidden="true" />
          {pending ? 'Recording…' : 'Confirm settlement'}
        </Button>
      </form>
    </Modal>
  );
}

const OVERRIDE_REASONS: ManualOverrideDto['reason'][] = [
  'Promised to pay tomorrow',
  'Card reader glitch',
  'Admin approved',
];

export function OverrideModal({
  profile,
  branch,
  onClose,
  notify,
  onDone,
}: BaseProps & { profile: MemberQuickProfile; branch: BranchItem; onDone: () => void }) {
  const [reason, setReason] = useState<ManualOverrideDto['reason']>(OVERRIDE_REASONS[0]);
  const [notes, setNotes] = useState('');
  const [openedAt] = useState(() => new Date().toLocaleString());
  const { pending, run } = useAction(notify);
  const min = BUSINESS_RULES.MIN_OVERRIDE_NOTE_LENGTH;
  const noteLength = notes.trim().length;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (noteLength < min) return;
    const payload: ManualOverrideDto = {
      userId: profile.id,
      branchId: branch.id,
      reason,
      notes: notes.trim(),
    };
    const ok = await run(
      () => apiPost('/api/access/override', payload),
      `Gate unlocked for ${profile.fullName}. Audit log recorded.`,
      'Manual override rejected.',
    );
    if (ok !== null) {
      onClose();
      onDone();
    }
  };

  return (
    <Modal open onClose={onClose} title="Manual gate override" subtitle="Written to the audit log · max 2 per member per month">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="va-label">Branch</span>
            <input className="va-field text-xs font-semibold opacity-80" readOnly value={`${branch.code} · ${branch.name}`} />
          </label>
          <label>
            <span className="va-label">Time</span>
            <input className="va-field text-xs font-semibold opacity-80" readOnly value={openedAt} />
          </label>
        </div>
        <label className="block">
          <span className="va-label">Reason</span>
          <select className="va-field" value={reason} onChange={(e) => setReason(e.target.value as ManualOverrideDto['reason'])}>
            {OVERRIDE_REASONS.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="va-label flex justify-between">
            <span>Justification (at least {min} characters)</span>
            <span className="tabular-nums">{noteLength} / {min}</span>
          </span>
          <textarea className="va-field" required minLength={min} rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Why is this override authorised?" />
        </label>
        <button
          type="submit"
          disabled={pending || noteLength < min}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 text-sm font-bold tracking-wider text-zinc-950 uppercase hover:bg-amber-400 disabled:opacity-50"
        >
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          {pending ? 'Unlocking…' : 'Confirm override & unlock gate'}
        </button>
      </form>
    </Modal>
  );
}

export function ReplaceCardModal({
  profile,
  onClose,
  notify,
  onDone,
}: BaseProps & { profile: MemberQuickProfile; onDone: () => void }) {
  const [uid, setUid] = useState('');
  const [why, setWhy] = useState<ReplaceCardDto['lostOrDamagedReason']>('LOST');
  const [method, setMethod] = useState<ReplaceCardDto['paymentMethod']>(PaymentMethod.CASH);
  const { pending, run } = useAction(notify);
  const fee = BUSINESS_RULES.CARD_REPLACEMENT_FEE_BDT;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: ReplaceCardDto = {
      userId: profile.id,
      newCardUid: uid.trim().toUpperCase(),
      paymentMethod: method,
      lostOrDamagedReason: why,
    };
    const ok = await run(
      () => apiPost('/api/access/cards/replace', payload),
      `Card replaced (${fee} BDT billed). New UID ${payload.newCardUid} is active.`,
      'Card replacement failed.',
    );
    if (ok !== null) {
      onClose();
      onDone();
    }
  };

  return (
    <Modal open onClose={onClose} title="Replace RFID card" subtitle={`Revokes the old UID now and bills ${fee} BDT`}>
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="va-label">New card UID</span>
          <input className="va-field font-mono uppercase" required minLength={4} value={uid} onChange={(e) => setUid(e.target.value.toUpperCase())} placeholder="VA-RFID-9012" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="va-label">Reason</span>
            <select className="va-field" value={why} onChange={(e) => setWhy(e.target.value as ReplaceCardDto['lostOrDamagedReason'])}>
              <option value="LOST">Lost card</option>
              <option value="DAMAGED">Damaged card</option>
            </select>
          </label>
          <label>
            <span className="va-label">Fee payment ({fee} BDT)</span>
            <select className="va-field" value={method} onChange={(e) => setMethod(e.target.value as ReplaceCardDto['paymentMethod'])}>
              {RECEPTION_PAYMENT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </label>
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          <CreditCard className="h-5 w-5" aria-hidden="true" />
          {pending ? 'Replacing…' : `Issue new card (${fee} BDT)`}
        </Button>
      </form>
    </Modal>
  );
}

export function WalkInModal({
  branch,
  onClose,
  notify,
  onCreated,
}: BaseProps & { branch: BranchItem; onCreated: (userId?: string) => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+8801');
  const [email, setEmail] = useState('');
  const [emergency, setEmergency] = useState('');
  const [cardUid, setCardUid] = useState('');
  const { pending, run } = useAction(notify);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: OnboardMemberDto = {
      fullName: name.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      emergencyContact: emergency.trim() || undefined,
      homeBranchId: branch.id,
      cardUid: cardUid.trim() ? cardUid.trim().toUpperCase() : undefined,
    };
    const created = await run(
      () => apiPost<{ id: string }>('/api/users/onboard', payload),
      `Walk-in member ${payload.fullName} onboarded.`,
      'Walk-in onboarding failed.',
    );
    if (created !== null) {
      onClose();
      onCreated(created?.id);
    }
  };

  return (
    <Modal open onClose={onClose} title="Walk-in onboarding" subtitle={`Joins branch ${branch.code}, RFID card optional`}>
      <form onSubmit={submit} className="space-y-3.5">
        <label className="block">
          <span className="va-label">Full name</span>
          <input className="va-field" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} placeholder="Tanvir Ahmed" />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label>
            <span className="va-label">Phone</span>
            <input className="va-field" type="tel" required minLength={10} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </label>
          <label>
            <span className="va-label">Email (optional)</span>
            <input className="va-field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label>
            <span className="va-label">Emergency contact (optional)</span>
            <input className="va-field" value={emergency} onChange={(e) => setEmergency(e.target.value)} />
          </label>
          <label>
            <span className="va-label">RFID card UID (optional)</span>
            <input className="va-field font-mono uppercase" value={cardUid} onChange={(e) => setCardUid(e.target.value.toUpperCase())} placeholder="VA-RFID-9910" />
          </label>
        </div>
        <Button type="submit" disabled={pending} className="w-full">
          <UserPlus className="h-5 w-5" aria-hidden="true" />
          {pending ? 'Onboarding…' : 'Create walk-in member'}
        </Button>
      </form>
    </Modal>
  );
}
