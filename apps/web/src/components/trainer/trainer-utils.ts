import { BUSINESS_RULES, SessionType } from '@vintage/shared';
import type { TrainerSessionItem } from '@/lib/types';

export const SESSION_TONE: Record<SessionType, string> = {
  [SessionType.PERSONAL_TRAINING]: 'border-crimson/60 bg-oxblood/20',
  [SessionType.GROUP_CLASS]: 'border-amber-500/60 bg-amber-500/10',
  [SessionType.OPEN_AVAILABILITY]: 'border-steel bg-iron',
};

export const SESSION_LABEL: Record<SessionType, string> = {
  [SessionType.PERSONAL_TRAINING]: '1-on-1 PT',
  [SessionType.GROUP_CLASS]: 'Group class',
  [SessionType.OPEN_AVAILABILITY]: 'Open slot',
};

/** ISO string -> value for <input type="datetime-local"> in the browser's timezone. */
export function toLocalDatetimeInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// shortcut: per-session rates are hard-coded estimates; move to plan/pricing data when payouts become real.
const PT_RATE_BDT = 1200;
const GROUP_RATE_BDT = 500;

export function computeEarnings(sessions: TrainerSessionItem[]) {
  const active = sessions.filter((s) => !s.isCancelled);
  const gross = active.reduce((sum, s) => {
    const rate =
      s.type === SessionType.PERSONAL_TRAINING
        ? PT_RATE_BDT
        : s.isOffPeakDeal && s.offPeakPriceBdt
          ? s.offPeakPriceBdt
          : GROUP_RATE_BDT;
    return sum + s.confirmedCount * rate;
  }, 0);
  return {
    totalSlots: active.length,
    completedCount: active.filter((s) => new Date(s.endTime).getTime() < Date.now()).length,
    bookings: active.reduce((sum, s) => sum + s.confirmedCount, 0),
    grossBdt: gross,
    commissionBdt: Math.round((gross * BUSINESS_RULES.DEFAULT_TRAINER_COMMISSION_PCT) / 100),
  };
}
