'use client';

import { Suspense, useEffect, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, Check, Inbox, WifiOff } from 'lucide-react';
import type { AuthSessionResponse, RegisterDto, VerifyOtpDto } from '@vintage/shared';
import { apiGet, apiPost, errorMessage } from '@/lib/api';
import { FALLBACK_BRANCHES, FALLBACK_PLANS } from '@/lib/fallback-data';
import type { BranchItem, MembershipPlanItem } from '@/lib/types';
import { MockCheckoutModal } from '@/components/billing/MockCheckoutModal';
import { BrandCrest } from '@/components/ui/BrandCrest';
import { DetailsStep, HealthStep, OtpStep, PlanStep, type Details, type Health } from '@/components/onboard/OnboardSteps';

const STEPS = ['Details', 'Health', 'Verify', 'Plan'] as const;

// ?branch= accepts a branch code (GUL) or id; ?plan= a plan id.
const findBranch = (list: BranchItem[], param: string | null) =>
  param ? list.find((b) => b.id === param || b.code.toUpperCase() === param.trim().toUpperCase()) : undefined;

function OnboardFlow() {
  const router = useRouter();
  const params = useSearchParams();
  const branchParam = params.get('branch');
  const planParam = params.get('plan');

  const [step, setStep] = useState(1);
  const [branches, setBranches] = useState(FALLBACK_BRANCHES);
  const [plans, setPlans] = useState(FALLBACK_PLANS);
  const [apiOffline, setApiOffline] = useState(false);
  const [details, setDetails] = useState<Details>({
    fullName: '',
    email: '',
    phone: '+8801',
    password: '',
    homeBranchId: (findBranch(FALLBACK_BRANCHES, branchParam) ?? FALLBACK_BRANCHES[0]).id,
    emergencyContact: '',
  });
  const [health, setHealth] = useState<Health>({
    hasHeartCondition: false,
    hasChestPain: false,
    hasJointInjury: false,
    fitnessGoal: 'Hypertrophy & conditioning',
    signature: '',
  });
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [userId, setUserId] = useState<string>();
  const [plan, setPlan] = useState<MembershipPlanItem | null>(
    FALLBACK_PLANS.find((p) => p.id === planParam) ?? FALLBACK_PLANS[1],
  );
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void Promise.all([apiGet<BranchItem[]>('/api/branches'), apiGet<MembershipPlanItem[]>('/api/billing/plans')])
      .then(([b, p]) => {
        setApiOffline(false);
        if (b.length) {
          setBranches(b);
          setDetails((d) => ({ ...d, homeBranchId: (findBranch(b, branchParam) ?? b[0]).id }));
        }
        if (p.length) {
          setPlans(p);
          setPlan(p.find((x) => x.id === planParam) ?? p[0]);
        }
      })
      .catch(() => setApiOffline(true));
  }, [branchParam, planParam]);

  const attempt = async (work: () => Promise<void>, fallback: string) => {
    setError(null);
    setSubmitting(true);
    try {
      await work();
    } catch (err) {
      setError(errorMessage(err, fallback));
    } finally {
      setSubmitting(false);
    }
  };

  const toHealth = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setStep(2);
  };

  const register = (e: FormEvent) => {
    e.preventDefault();
    if (!health.signature) return setError('Sign the waiver to continue.');
    void attempt(async () => {
      const payload: RegisterDto = {
        fullName: details.fullName.trim(),
        email: details.email.trim() || undefined,
        phone: details.phone.trim(),
        password: details.password,
        homeBranchId: details.homeBranchId,
        emergencyContact: details.emergencyContact.trim() || undefined,
        parqData: {
          hasHeartCondition: health.hasHeartCondition,
          hasChestPain: health.hasChestPain,
          hasJointInjury: health.hasJointInjury,
          fitnessGoal: health.fitnessGoal.trim() || undefined,
          waiverSignatureDataUrl: health.signature,
        },
      };
      const res = await apiPost<AuthSessionResponse>('/api/auth/register', payload);
      setUserId(res.user.id);
      if (res.devOtpPreview) {
        setDevOtp(res.devOtpPreview);
        setOtp(res.devOtpPreview);
      }
      setStep(3);
    }, 'Registration failed. Check that the API is running.');
  };

  const verify = (e: FormEvent) => {
    e.preventDefault();
    void attempt(async () => {
      const payload: VerifyOtpDto = { identifier: details.email.trim() || details.phone.trim(), code: otp.trim() };
      const res = await apiPost<AuthSessionResponse>('/api/auth/verify-otp', payload);
      setUserId(res.user.id);
      setStep(4);
    }, 'That code is invalid or expired.');
  };

  return (
    <main className="min-h-screen bg-obsidian px-4 pt-6 pb-24 text-chalk md:px-6 md:py-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <nav className="flex items-center justify-between gap-3">
          <Link href="/login" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-steel px-4 text-xs font-bold text-silver uppercase hover:border-crimson hover:text-chalk">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Sign in instead
          </Link>
          {process.env.NODE_ENV !== 'production' ? (
            <Link href="/dev-inbox" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-steel px-4 text-xs font-bold text-amber-400 uppercase hover:border-amber-400">
              <Inbox className="h-4 w-4" aria-hidden="true" />
              Dev inbox
            </Link>
          ) : null}
        </nav>

        <div className="grid gap-6 lg:grid-cols-12">
          <aside className="relative hidden min-h-[32rem] overflow-hidden rounded-2xl border border-steel lg:col-span-4 lg:block">
            <Image src="/images/power-rack-detail.jpg" alt="" fill sizes="33vw" className="object-cover object-top" />
            <div className="absolute inset-0 bg-linear-to-t from-black via-black/60 to-transparent" />
            <div data-theme="dark" className="absolute inset-x-0 bottom-0 space-y-4 p-6 text-chalk">
              <BrandCrest size={44} />
              <p className="font-display text-3xl leading-none font-extrabold uppercase">Join in five minutes</p>
              <ul className="space-y-2 text-sm text-silver">
                <li>No paper forms at the desk</li>
                <li>Pay with bKash, Nagad or card</li>
                <li>Your QR pass opens the gate today</li>
              </ul>
            </div>
          </aside>

          <div className="space-y-5 lg:col-span-8">
            <header className="va-card p-5 md:p-6">
              <div className="flex items-center gap-3.5">
                <BrandCrest size={44} className="lg:hidden" />
                <h1 className="font-display text-3xl font-extrabold uppercase">Become a member</h1>
              </div>
              <ol className="mt-5 grid grid-cols-4 gap-2">
                {STEPS.map((label, i) => {
                  const n = i + 1;
                  const state = step === n ? 'current' : step > n ? 'done' : 'todo';
                  return (
                    <li
                      key={label}
                      aria-current={state === 'current' ? 'step' : undefined}
                      className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-bold sm:flex-row sm:justify-center sm:gap-2 ${
                        state === 'current' ? 'border-crimson bg-crimson/15' : state === 'done' ? 'border-emerald-500/40 text-emerald-400' : 'border-steel text-chrome'
                      }`}
                    >
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-obsidian tabular-nums">
                        {state === 'done' ? <Check className="h-3.5 w-3.5" aria-label="done" /> : n}
                      </span>
                      {label}
                    </li>
                  );
                })}
              </ol>
            </header>

            {apiOffline ? (
              <p role="status" className="flex items-center gap-2.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs font-medium text-amber-400">
                <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                Can&apos;t reach the server. Showing saved clubs and plans; you can sign up once it&apos;s back.
              </p>
            ) : null}

            {error ? (
              <p role="alert" className="flex items-start gap-2.5 rounded-xl border border-access-denied/60 bg-access-denied/15 p-4 text-sm font-semibold text-access-denied">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            ) : null}

            {step === 1 ? (
              <DetailsStep value={details} onChange={(p) => setDetails((d) => ({ ...d, ...p }))} branches={branches} onNext={toHealth} />
            ) : step === 2 ? (
              <HealthStep value={health} onChange={(p) => setHealth((h) => ({ ...h, ...p }))} submitting={submitting} onBack={() => setStep(1)} onSubmit={register} />
            ) : step === 3 ? (
              <OtpStep code={otp} onCode={setOtp} devPreview={devOtp} submitting={submitting} onSubmit={verify} />
            ) : (
              <PlanStep plans={plans} selected={plan} onSelect={setPlan} onCheckout={() => setCheckoutOpen(true)} onSkip={() => router.push('/member')} />
            )}
          </div>
        </div>
      </div>

      <MockCheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        plan={plan}
        targetUserId={userId}
        targetUserName={details.fullName}
        onSuccess={() => {
          setTimeout(() => {
            setCheckoutOpen(false);
            router.push('/member');
          }, 1000);
        }}
      />
    </main>
  );
}

export default function OnboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-obsidian p-6 text-center text-sm text-chrome">Loading…</div>}>
      <OnboardFlow />
    </Suspense>
  );
}
