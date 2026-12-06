'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Calendar, Dumbbell, Home, QrCode, User, WifiOff } from 'lucide-react';
import { UserRole, type BookSessionResponse } from '@vintage/shared';
import { apiDelete, apiPost } from '@/lib/api';
import { logoutAndWipe } from '@/lib/dal';
import type { MembershipPlanItem } from '@/lib/types';
import { useAction } from '@/lib/use-action';
import { useOnline } from '@/lib/use-online';
import { useRequireRole } from '@/lib/use-session';
import { MockCheckoutModal } from '@/components/billing/MockCheckoutModal';
import { BrandCrest } from '@/components/ui/BrandCrest';
import { SkeletonBlock } from '@/components/ui/Skeleton';
import { ToastBanner, type ToastState } from '@/components/ui/ToastBanner';
import { FreezeModal, PlanPickerModal } from '@/components/member/MemberModals';
import { HomeTab, PassTab, ProfileTab, ScheduleTab, WorkoutsTab } from '@/components/member/MemberTabs';
import { useMemberData } from '@/components/member/useMemberData';

export type MemberTab = 'home' | 'schedule' | 'pass' | 'workouts' | 'profile';

const NAV = [
  { id: 'home', label: 'Home', icon: Home, href: '/member' },
  { id: 'schedule', label: 'Schedule', icon: Calendar, href: '/member/schedule' },
  { id: 'pass', label: 'Pass', icon: QrCode, href: '/member/pass' },
  { id: 'workouts', label: 'Workouts', icon: Dumbbell, href: '/member/workouts' },
  { id: 'profile', label: 'Profile', icon: User, href: '/member/profile' },
] as const;

// Any signed-in role may preview the member app; the API scopes what each one sees.
const ANY_ROLE = Object.values(UserRole);

type ModalState = 'plans' | 'checkout' | 'freeze' | null;

export function MemberPortalClient({ initialTab = 'home' }: { initialTab?: MemberTab }) {
  const router = useRouter();
  const online = useOnline();
  const user = useRequireRole(ANY_ROLE);
  const data = useMemberData(user);
  const [tab, setTab] = useState<MemberTab>(initialTab);
  const [modal, setModal] = useState<ModalState>(null);
  const [checkoutPlan, setCheckoutPlan] = useState<MembershipPlanItem | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const { pending, run } = useAction(setToast);

  useEffect(() => setTab(initialTab), [initialTab]);

  if (data.loading || !user) {
    return (
      <div className="min-h-screen bg-obsidian p-4">
        <div className="mx-auto max-w-md space-y-4">
          <SkeletonBlock className="h-20" />
          <SkeletonBlock className="h-36" />
          <SkeletonBlock className="h-44" />
        </div>
      </div>
    );
  }

  // Tabs swap in place; the URL follows so a refresh or share lands on the same tab.
  const switchTab = (next: MemberTab) => {
    setTab(next);
    window.history.replaceState(null, '', NAV.find((n) => n.id === next)!.href);
  };

  const plan = checkoutPlan ?? data.plans[0] ?? null;
  const daysLeft = data.membership
    ? Math.ceil((new Date(data.membership.endDate).getTime() - Date.now()) / 86_400_000)
    : null;

  const book = async (sessionId: string) => {
    const ok = await run(
      () => apiPost<BookSessionResponse>(`/api/scheduling/sessions/${sessionId}/book`, {}),
      (res) => (res.status === 'CONFIRMED' ? 'Booked. Reminder scheduled.' : `Class full: you're #${res.waitlistOrder ?? 1} on the waitlist.`),
      'Unable to book session.',
    );
    if (ok !== null) data.reload();
  };

  const cancelBooking = async (bookingId: string) => {
    const ok = await run(() => apiDelete(`/api/scheduling/bookings/${bookingId}`), 'Booking cancelled. The waitlist moves up.', 'Unable to cancel booking.');
    if (ok !== null) data.reload();
  };

  const tapLocker = async (lockerId: string) => {
    const ok = await run(() => apiPost(`/api/facility/lockers/${lockerId}/tap`, { userId: user.id }), 'Locker toggled.', 'Locker action failed.');
    if (ok !== null) data.reload();
  };

  const logout = () => void logoutAndWipe().then(() => router.push('/login'));

  return (
    <div className="min-h-screen bg-obsidian pb-44 text-chalk md:pb-28">
      {!online || data.branches.some((b) => !b.edgeNodeOnline) ? (
        <p role="alert" className="flex items-center justify-center gap-2 bg-amber-500 px-3 py-2 text-xs font-bold text-zinc-950 uppercase">
          <WifiOff className="h-4 w-4" aria-hidden="true" />
          Offline: your gate pass still works
        </p>
      ) : null}

      <header className="sticky top-0 z-20 border-b border-steel bg-obsidian px-4 py-3">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5">
            <BrandCrest size={38} />
            <div>
              <p className="font-display text-lg leading-none font-extrabold uppercase">Vintage Aesthetics</p>
              <p className="text-xs text-chrome">{user.fullName}</p>
            </div>
          </Link>
          {daysLeft !== null && daysLeft > 0 ? (
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400 tabular-nums">
              {daysLeft} days left
            </span>
          ) : (
            <button type="button" onClick={() => setModal('plans')} className="min-h-10 rounded-full bg-crimson px-4 text-xs font-bold text-white uppercase hover:bg-crimson-hover">
              Renew
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-5 px-4 pt-5">
        <label className="flex items-center justify-between gap-3 rounded-xl border border-steel bg-iron px-3.5 py-2.5">
          <span className="text-xs font-bold text-chrome">Club</span>
          <select className="va-field flex-1 text-xs font-bold" value={data.branchId} onChange={(e) => data.changeBranch(e.target.value)}>
            {data.branches.map((b) => (
              <option key={b.id} value={b.id}>{b.code} · {b.name}</option>
            ))}
          </select>
        </label>

        {tab === 'home' ? (
          <HomeTab user={user} data={data} onOpenPass={() => switchTab('pass')} onBrowse={() => switchTab('schedule')} onClaimOffer={() => setModal('checkout')} />
        ) : tab === 'schedule' ? (
          <ScheduleTab data={data} pending={pending} onBook={(id) => void book(id)} onCancel={(id) => void cancelBooking(id)} />
        ) : tab === 'pass' ? (
          <PassTab user={user} data={data} onLockerTap={(id) => void tapLocker(id)} />
        ) : tab === 'workouts' ? (
          <WorkoutsTab data={data} />
        ) : (
          <ProfileTab user={user} data={data} onRenew={() => setModal('plans')} onFreeze={() => setModal('freeze')} onLogout={logout} />
        )}
      </main>

      <nav aria-label="Member" className="fixed inset-x-0 bottom-0 z-30 border-t border-steel bg-iron px-2 pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid max-w-2xl grid-cols-5 items-center gap-1 py-1.5">
          {NAV.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return id === 'pass' ? (
              <button
                key={id}
                type="button"
                onClick={() => switchTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`mx-auto -mt-5 flex h-14 w-14 flex-col items-center justify-center rounded-2xl border-2 text-white shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-[background-color,scale] duration-150 ease-out motion-safe:active:scale-95 ${
                  active ? 'border-white bg-crimson' : 'border-silver/40 bg-oxblood hover:bg-crimson'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="mt-0.5 text-xs font-extrabold uppercase">{label}</span>
              </button>
            ) : (
              <button
                key={id}
                type="button"
                onClick={() => switchTab(id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-12 flex-col items-center justify-center rounded-xl text-xs font-bold transition-colors ${
                  active ? 'text-crimson' : 'text-chrome hover:text-chalk'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="mt-0.5">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {modal === 'plans' && data.plans.length > 0 ? (
        <PlanPickerModal
          plans={data.plans}
          initial={plan}
          onClose={() => setModal(null)}
          onContinue={(p) => {
            setCheckoutPlan(p);
            setModal('checkout');
          }}
        />
      ) : null}
      <MockCheckoutModal open={modal === 'checkout'} onClose={() => setModal(null)} plan={plan} onSuccess={data.reload} />
      {modal === 'freeze' && data.membership ? (
        <FreezeModal subscriptionId={data.membership.id} onClose={() => setModal(null)} notify={setToast} onFrozen={data.reload} />
      ) : null}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
