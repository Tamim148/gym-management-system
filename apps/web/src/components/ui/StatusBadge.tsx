import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  ShieldAlert,
  Snowflake,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { EntryStatus, EquipmentStatus, PaymentStatus } from '@vintage/shared';

type Tone = 'ok' | 'warn' | 'denied' | 'muted';

const TONES: Record<Tone, string> = {
  ok: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500',
  warn: 'border-amber-500/40 bg-amber-500/15 text-amber-500',
  denied: 'border-access-denied/60 bg-access-denied/15 text-access-denied',
  muted: 'border-zinc-400/40 bg-zinc-500/15 text-chrome',
};

interface BadgeSpec {
  tone: Tone;
  icon: LucideIcon;
  label: string;
}

// Status is never colour-only: every badge pairs its tone with an icon and a label.
function Badge({ tone, icon: Icon, label }: BadgeSpec) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold tracking-wide ${TONES[tone]}`}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
      {label}
    </span>
  );
}

const ENTRY: Record<EntryStatus, BadgeSpec> = {
  [EntryStatus.ALLOWED]: { tone: 'ok', icon: CheckCircle2, label: 'Granted' },
  [EntryStatus.MANUAL_OVERRIDE]: { tone: 'warn', icon: ShieldAlert, label: 'Manual Override' },
  [EntryStatus.DENIED_FROZEN]: { tone: 'denied', icon: Lock, label: 'Denied: Frozen' },
  [EntryStatus.DENIED_EXPIRED]: { tone: 'denied', icon: Lock, label: 'Denied: Expired' },
  [EntryStatus.DENIED_WRONG_BRANCH]: { tone: 'denied', icon: Lock, label: 'Denied: Wrong Branch' },
  [EntryStatus.DENIED_UNPAID]: { tone: 'denied', icon: Lock, label: 'Denied: Unpaid Dues' },
};

const PAYMENT: Partial<Record<PaymentStatus, BadgeSpec>> = {
  [PaymentStatus.PAID]: { tone: 'ok', icon: CheckCircle2, label: 'Paid' },
  [PaymentStatus.PARTIAL]: { tone: 'warn', icon: Clock, label: 'Partial' },
  [PaymentStatus.FROZEN]: { tone: 'muted', icon: Snowflake, label: 'Frozen' },
};

const EQUIPMENT: Record<EquipmentStatus, BadgeSpec> = {
  [EquipmentStatus.OPERATIONAL]: { tone: 'ok', icon: CheckCircle2, label: 'Operational' },
  [EquipmentStatus.UNDER_MAINTENANCE]: { tone: 'warn', icon: Wrench, label: 'Maintenance' },
  [EquipmentStatus.OUT_OF_ORDER]: { tone: 'denied', icon: AlertTriangle, label: 'Out of Order' },
};

export function EntryStatusBadge({ status }: { status: EntryStatus }) {
  return <Badge {...(ENTRY[status] ?? ENTRY[EntryStatus.DENIED_UNPAID])} />;
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge {...(PAYMENT[status] ?? { tone: 'denied', icon: AlertTriangle, label: status })} />;
}

export function EquipmentStatusBadge({ status }: { status: EquipmentStatus }) {
  return <Badge {...(EQUIPMENT[status] ?? EQUIPMENT[EquipmentStatus.OUT_OF_ORDER])} />;
}
