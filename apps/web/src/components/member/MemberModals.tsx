'use client';

import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';
import type { FreezeSubscriptionDto } from '@vintage/shared';
import { apiPost } from '@/lib/api';
import { formatBdt } from '@/lib/dal';
import type { MembershipPlanItem } from '@/lib/types';
import { useAction, type Notify } from '@/lib/use-action';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

export function PlanPickerModal({
  plans,
  initial,
  onClose,
  onContinue,
}: {
  plans: MembershipPlanItem[];
  initial: MembershipPlanItem | null;
  onClose: () => void;
  onContinue: (plan: MembershipPlanItem) => void;
}) {
  const [picked, setPicked] = useState(initial ?? plans[0] ?? null);
  return (
    <Modal open onClose={onClose} title="Choose a plan" subtitle="Then pay with bKash, Nagad or card">
      <div className="space-y-4">
        <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Plans">
          {plans.map((p) => (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={picked?.id === p.id}
              onClick={() => setPicked(p)}
              className={`min-h-20 rounded-xl border p-3 text-left transition-colors ${
                picked?.id === p.id ? 'border-crimson bg-oxblood/40' : 'border-steel bg-obsidian hover:border-chrome'
              }`}
            >
              <p className="font-display text-lg font-bold uppercase">{p.name}</p>
              <p className="text-sm font-extrabold text-crimson tabular-nums">{formatBdt(p.priceBdt)}</p>
            </button>
          ))}
        </div>
        <Button disabled={!picked} onClick={() => picked && onContinue(picked)} className="w-full">
          Continue to payment
        </Button>
      </div>
    </Modal>
  );
}

export function FreezeModal({
  subscriptionId,
  onClose,
  notify,
  onFrozen,
}: {
  subscriptionId: string;
  onClose: () => void;
  notify: Notify;
  onFrozen: () => void;
}) {
  const [days, setDays] = useState('7');
  const [reason, setReason] = useState('Travel / personal break');
  const { pending, run } = useAction(notify);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const payload: FreezeSubscriptionDto = { days: Number(days), reason: reason.trim() || undefined };
    const ok = await run(
      () => apiPost(`/api/billing/subscriptions/${subscriptionId}/freeze`, payload),
      `Membership frozen for ${payload.days} days.`,
      'Freeze request rejected.',
    );
    if (ok !== null) {
      onClose();
      onFrozen();
    }
  };

  return (
    <Modal open onClose={onClose} title="Freeze membership" subtitle="Pause for 3 to 30 days; your expiry moves back to match">
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="va-label">Days (3–30)</span>
          <input className="va-field font-bold" type="number" min={3} max={30} required value={days} onChange={(e) => setDays(e.target.value)} />
        </label>
        <label className="block">
          <span className="va-label">Reason (optional)</span>
          <input className="va-field" value={reason} onChange={(e) => setReason(e.target.value)} />
        </label>
        <Button type="submit" disabled={pending} className="w-full">
          <Lock className="h-4 w-4" aria-hidden="true" />
          {pending ? 'Freezing…' : 'Confirm freeze'}
        </Button>
      </form>
    </Modal>
  );
}
