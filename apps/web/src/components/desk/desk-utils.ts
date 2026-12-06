import { EntryStatus, PaymentMethod } from '@vintage/shared';

const DENIED: ReadonlySet<EntryStatus> = new Set([
  EntryStatus.DENIED_UNPAID,
  EntryStatus.DENIED_EXPIRED,
  EntryStatus.DENIED_FROZEN,
  EntryStatus.DENIED_WRONG_BRANCH,
]);

export const isDeniedStatus = (status: EntryStatus): boolean => DENIED.has(status);

export const RECEPTION_PAYMENT_OPTIONS = [
  { value: PaymentMethod.CASH, label: 'Cash (reception drawer)' },
  { value: PaymentMethod.POS_TERMINAL, label: 'Card POS terminal' },
  { value: PaymentMethod.MOCK_BKASH, label: 'bKash' },
  { value: PaymentMethod.MOCK_NAGAD, label: 'Nagad' },
] as const;

/** Two-tone chime so reception hears a denied tap without looking. */
export function playDenialBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, ctx.currentTime);
    osc.frequency.setValueAtTime(380, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
  } catch {
    // Autoplay policy can block audio before the first interaction.
  }
}

export const initials = (name: string): string =>
  name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');
