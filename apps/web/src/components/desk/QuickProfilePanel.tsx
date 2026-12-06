import { Banknote, CreditCard, ShieldAlert } from 'lucide-react';
import { BUSINESS_RULES, type MemberQuickProfile } from '@vintage/shared';
import { formatBdt } from '@/lib/dal';
import { Button } from '@/components/ui/Button';
import { SkeletonBlock } from '@/components/ui/Skeleton';
import { EntryStatusBadge, PaymentStatusBadge } from '@/components/ui/StatusBadge';
import { initials } from './desk-utils';

interface Props {
  profile: MemberQuickProfile | null;
  loading: boolean;
  onCollect: () => void;
  onOverride: () => void;
  onReplaceCard: () => void;
}

export function QuickProfilePanel({ profile, loading, onCollect, onOverride, onReplaceCard }: Props) {
  const sub = profile?.subscription;
  const due = sub?.dueAmountBdt ?? 0;

  return (
    <aside className="va-card p-5 lg:col-span-4">
      <h2 className="border-b border-steel pb-3 font-display text-2xl font-bold uppercase">Member</h2>

      {loading ? (
        <div className="mt-4 space-y-3">
          <SkeletonBlock className="h-24" />
          <SkeletonBlock className="h-32" />
          <SkeletonBlock className="h-12" />
        </div>
      ) : !profile ? (
        <p className="mt-6 rounded-xl border border-dashed border-steel p-6 text-center text-sm text-chrome">
          Pick a member from the stream or the search bar to see dues and gate controls.
        </p>
      ) : (
        <div className="mt-4 space-y-5">
          <div className="flex items-center gap-3.5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-oxblood font-display text-2xl font-extrabold text-white">
              {initials(profile.fullName)}
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-display text-2xl font-bold uppercase">{profile.fullName}</h3>
              <p className="text-xs text-chrome">
                {profile.phone} · {profile.status}
              </p>
              {profile.activeCardUid ? (
                <p className="mt-0.5 font-mono text-xs text-amber-600">RFID {profile.activeCardUid}</p>
              ) : null}
            </div>
          </div>

          <div className="rounded-xl border border-steel bg-obsidian p-4">
            {sub ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase">{sub.planName}</span>
                  <PaymentStatusBadge status={sub.paymentStatus} />
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-chrome">Balance due</span>
                  <span className={`font-display text-2xl font-extrabold ${due > 0 ? 'text-access-denied' : 'text-emerald-600'}`}>
                    {formatBdt(due)}
                  </span>
                </div>
                <p className="text-xs text-chrome">
                  Expires {new Date(sub.endDate).toLocaleDateString()} · {sub.remainingCredits} credits left
                </p>
              </div>
            ) : (
              <p className="text-xs font-medium text-amber-600">No active plan. Use Collect payment to assign one.</p>
            )}
          </div>

          <div className="space-y-2.5">
            <Button variant="success" onClick={onCollect} className="w-full">
              <Banknote className="h-5 w-5" aria-hidden="true" />
              {due > 0 ? `Collect payment (${formatBdt(due)})` : 'Collect payment / new plan'}
            </Button>
            <Button variant="warn" onClick={onOverride} className="w-full border-2">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              Manual override
            </Button>
            <Button variant="secondary" onClick={onReplaceCard} className="w-full">
              <CreditCard className="h-5 w-5" aria-hidden="true" />
              Replace card ({BUSINESS_RULES.CARD_REPLACEMENT_FEE_BDT} BDT)
            </Button>
          </div>

          <div>
            <p className="mb-2 text-xs font-bold text-chrome">Last 5 check-ins</p>
            {profile.recentAttendance.length === 0 ? (
              <p className="text-xs text-chrome">No recent check-ins.</p>
            ) : (
              <ul className="space-y-2">
                {profile.recentAttendance.slice(0, 5).map((att) => (
                  <li key={att.id} className="flex items-center justify-between rounded-lg border border-steel px-3 py-2 text-xs">
                    <EntryStatusBadge status={att.entryStatus} />
                    <span className="text-chrome tabular-nums">
                      {new Date(att.scannedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
