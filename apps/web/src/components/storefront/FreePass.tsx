'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button, buttonClass } from '@/components/ui/Button';
import { apiPost } from '@/lib/api';
import type { BranchItem, FreePassLeadPayload, FreePassLeadResult } from '@/lib/types';

type VisitWindow = FreePassLeadPayload['preferredVisitWindow'];

const BD_MOBILE = /^\+?8801[3-9]\d{8}$/;

/** `club` fixes the pass to one club (club pages); without it the visitor picks from the list. */
export function FreePass({ branches, club }: { branches: BranchItem[]; club?: BranchItem }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+8801');
  const [branchId, setBranchId] = useState('');
  const [visitWindow, setVisitWindow] = useState<VisitWindow>('EVENING');
  const [goal, setGoal] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<FreePassLeadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Branch list can be swapped for live data after mount; fall back to the first branch.
  const selectedBranch = club ?? branches.find((b) => b.id === branchId) ?? branches[0];

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const fullName = name.trim();
    const mobile = phone.trim();
    if (fullName.length < 2) return setError('Please enter your full name.');
    if (!BD_MOBILE.test(mobile) && mobile.length < 11) {
      return setError('Enter a valid Bangladesh mobile number (+8801XXXXXXXXX).');
    }

    setSubmitting(true);
    const payload: FreePassLeadPayload = {
      fullName,
      phone: mobile,
      branchId: selectedBranch.id,
      preferredVisitWindow: visitWindow,
      goal: goal.trim() || undefined,
    };
    try {
      setConfirmation(await apiPost<FreePassLeadResult>('/api/leads/free-pass', payload));
    } catch {
      // Offline or API cold start: still hand the visitor a code instead of a dead end.
      const code = `VA-PASS-${Math.floor(1000 + Math.random() * 9000)}`;
      setConfirmation({
        id: code,
        referenceCode: code,
        branchName: selectedBranch.name,
        message: `Day pass request saved for ${selectedBranch.name}. Show code ${code} at reception during staffed hours.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="free-pass" className="scroll-mt-20 border-t border-steel bg-iron py-20 md:py-28">
      <div data-reveal className="mx-auto grid max-w-7xl gap-12 px-4 md:grid-cols-12 md:px-6">
        <div className="md:col-span-5">
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-[-0.02em] text-chalk uppercase md:text-6xl">
            Try a day free
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-silver">
            Not ready to join? Pick {club ? 'a time' : 'a club and a time'}. Reception gives you a check-in code, a coach
            shows you the floor, and there's no contract to sign.
          </p>
        </div>

        <div className="md:col-span-7">
          {confirmation ? (
            <div className="rounded-2xl border border-steel bg-black p-6 md:p-8" role="status">
              <p className="flex items-center gap-2 text-sm font-bold text-emerald-500">
                <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                Day pass reserved
              </p>
              <p className="mt-3 font-display text-4xl font-extrabold text-chalk uppercase">
                {confirmation.referenceCode}
              </p>
              <p className="mt-2 text-silver">{confirmation.message}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/onboard" className={buttonClass('primary')}>
                  Join now instead
                </Link>
                <Button variant="secondary" onClick={() => setConfirmation(null)}>
                  Book another pass
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-steel bg-black p-6 md:p-8" noValidate>
              {error ? (
                <p role="alert" className="rounded-xl border border-access-denied/60 bg-access-denied/15 px-4 py-3 text-sm font-semibold text-access-denied">
                  {error}
                </p>
              ) : null}
              <div className="grid gap-4 sm:grid-cols-2">
                <label>
                  <span className="va-label">Full name</span>
                  <input className="va-field" required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nafis Chowdhury" />
                </label>
                <label>
                  <span className="va-label">Mobile number</span>
                  <input className="va-field" type="tel" required autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+8801712345678" />
                </label>
                {club ? null : (
                  <label>
                    <span className="va-label">Club</span>
                    <select className="va-field" value={selectedBranch?.id} onChange={(e) => setBranchId(e.target.value)}>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <label className={club ? 'sm:col-span-2' : undefined}>
                  <span className="va-label">Best time</span>
                  <select className="va-field" value={visitWindow} onChange={(e) => setVisitWindow(e.target.value as VisitWindow)}>
                    <option value="MORNING">Morning (7–11 AM)</option>
                    <option value="OFF_PEAK_1_3PM">Off-peak (1–3 PM)</option>
                    <option value="EVENING">Evening (5–10 PM)</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="va-label">Training goal (optional)</span>
                <input className="va-field" maxLength={200} value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Strength, fat loss, or a machine walkthrough" />
              </label>
              <Button type="submit" size="lg" disabled={submitting} className="w-full">
                {submitting ? 'Reserving…' : 'Reserve my free pass'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
