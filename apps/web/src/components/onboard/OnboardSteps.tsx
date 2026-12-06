'use client';

import type { FormEvent, ReactNode } from 'react';
import { KeyRound } from 'lucide-react';
import { formatBdt } from '@/lib/dal';
import type { BranchItem, MembershipPlanItem } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { SignaturePad } from './SignaturePad';

export interface Details {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  homeBranchId: string;
  emergencyContact: string;
}

export interface Health {
  hasHeartCondition: boolean;
  hasChestPain: boolean;
  hasJointInjury: boolean;
  fitnessGoal: string;
  signature: string;
}

function StepCard({ title, note, onSubmit, children }: { title: string; note?: string; onSubmit?: (e: FormEvent) => void; children: ReactNode }) {
  const body = (
    <>
      <div>
        <h2 className="font-display text-2xl font-bold uppercase">{title}</h2>
        {note ? <p className="mt-1 text-xs text-chrome">{note}</p> : null}
      </div>
      {children}
    </>
  );
  return onSubmit ? (
    <form onSubmit={onSubmit} className="va-card space-y-5 p-6">{body}</form>
  ) : (
    <section className="va-card space-y-5 p-6">{body}</section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="va-label">{label}</span>
      {children}
    </label>
  );
}

export function DetailsStep({
  value,
  onChange,
  branches,
  onNext,
}: {
  value: Details;
  onChange: (patch: Partial<Details>) => void;
  branches: BranchItem[];
  onNext: (e: FormEvent) => void;
}) {
  return (
    <StepCard title="Your details" note="Your home club is where your plan is billed. VIP plans open all three." onSubmit={onNext}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name *">
          <input className="va-field" required minLength={2} autoComplete="name" value={value.fullName} onChange={(e) => onChange({ fullName: e.target.value })} />
        </Field>
        <Field label="Mobile (+880…) *">
          <input className="va-field" type="tel" required minLength={10} autoComplete="tel" placeholder="+8801712345678" value={value.phone} onChange={(e) => onChange({ phone: e.target.value })} />
        </Field>
        <Field label="Email">
          <input className="va-field" type="email" autoComplete="email" value={value.email} onChange={(e) => onChange({ email: e.target.value })} />
        </Field>
        <Field label="Home club *">
          <select className="va-field" required value={value.homeBranchId} onChange={(e) => onChange({ homeBranchId: e.target.value })}>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.code} · {b.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Password (10+ characters) *">
          <input className="va-field" type="password" required minLength={10} maxLength={128} autoComplete="new-password" value={value.password} onChange={(e) => onChange({ password: e.target.value })} />
        </Field>
        <Field label="Emergency contact">
          <input className="va-field" placeholder="Name and phone" value={value.emergencyContact} onChange={(e) => onChange({ emergencyContact: e.target.value })} />
        </Field>
      </div>
      <Button type="submit" size="lg" className="w-full">Continue</Button>
    </StepCard>
  );
}

const QUESTIONS = [
  { key: 'hasHeartCondition', label: 'Do you have a known heart or cardiovascular condition?' },
  { key: 'hasChestPain', label: 'Do you get chest pain or dizziness when you exert yourself?' },
  { key: 'hasJointInjury', label: 'Do you have a joint, spine or knee injury a coach should work around?' },
] as const;

export function HealthStep({
  value,
  onChange,
  submitting,
  onBack,
  onSubmit,
}: {
  value: Health;
  onChange: (patch: Partial<Health>) => void;
  submitting: boolean;
  onBack: () => void;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <StepCard title="Health check & waiver" note="Your answers and signature are encrypted at rest and only shown to staff who need them." onSubmit={onSubmit}>
      <fieldset className="space-y-3">
        <legend className="sr-only">Health questions</legend>
        {QUESTIONS.map((q) => (
          <label key={q.key} className="flex min-h-13 cursor-pointer items-center justify-between gap-4 rounded-xl border border-steel bg-obsidian px-4 py-3">
            <span className="text-sm text-silver">{q.label}</span>
            <input type="checkbox" className="h-5 w-5 shrink-0" checked={value[q.key]} onChange={(e) => onChange({ [q.key]: e.target.checked })} />
          </label>
        ))}
      </fieldset>
      <Field label="Main training goal">
        <input className="va-field" value={value.fitnessGoal} onChange={(e) => onChange({ fitnessGoal: e.target.value })} />
      </Field>
      <SignaturePad signed={Boolean(value.signature)} onChange={(signature) => onChange({ signature })} />
      <div className="flex gap-3">
        <Button variant="secondary" size="lg" onClick={onBack}>Back</Button>
        <Button type="submit" size="lg" disabled={submitting} className="flex-1">
          {submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </div>
    </StepCard>
  );
}

export function OtpStep({
  code,
  onCode,
  devPreview,
  submitting,
  onSubmit,
}: {
  code: string;
  onCode: (code: string) => void;
  devPreview: string | null;
  submitting: boolean;
  onSubmit: (e: FormEvent) => void;
}) {
  return (
    <StepCard title="Verify your number" note="We sent a 6-digit code. In local development it lands in the Dev Inbox." onSubmit={onSubmit}>
      {devPreview ? (
        <p className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs font-bold text-amber-400">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
          Dev code: <span className="font-display text-xl tracking-[0.25em] text-chalk tabular-nums">{devPreview}</span>
        </p>
      ) : null}
      <Field label="6-digit code">
        <input
          className="va-field min-h-14 text-center font-display text-3xl font-extrabold tracking-[0.35em]"
          required
          inputMode="numeric"
          autoComplete="one-time-code"
          minLength={6}
          maxLength={6}
          value={code}
          onChange={(e) => onCode(e.target.value)}
        />
      </Field>
      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        {submitting ? 'Verifying…' : 'Verify'}
      </Button>
    </StepCard>
  );
}

export function PlanStep({
  plans,
  selected,
  onSelect,
  onCheckout,
  onSkip,
}: {
  plans: MembershipPlanItem[];
  selected: MembershipPlanItem | null;
  onSelect: (plan: MembershipPlanItem) => void;
  onCheckout: () => void;
  onSkip: () => void;
}) {
  return (
    <StepCard title="Pick your plan" note="You're verified. Pay with bKash, Nagad or card to activate your pass.">
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Plans">
        {plans.map((p) => {
          const active = selected?.id === p.id;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelect(p)}
              className={`min-h-28 rounded-xl border p-4 text-left transition-colors ${
                active ? 'border-crimson bg-oxblood/30' : 'border-steel bg-obsidian hover:border-chrome'
              }`}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="font-display text-xl font-bold uppercase">{p.name}</span>
                {p.roamingEnabled ? <span className="text-xs font-bold whitespace-nowrap text-crimson">All 3 clubs</span> : null}
              </span>
              <span className="mt-2 block font-display text-2xl font-extrabold tabular-nums">{formatBdt(p.priceBdt)}</span>
              <span className="mt-1 block text-xs text-chrome">{p.durationDays} days</span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-3">
        <Button size="lg" disabled={!selected} onClick={onCheckout} className="flex-1">Pay & activate</Button>
        <Button variant="secondary" size="lg" onClick={onSkip}>Skip for now</Button>
      </div>
    </StepCard>
  );
}
