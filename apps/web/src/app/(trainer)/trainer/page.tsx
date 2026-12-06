'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Calendar, ClipboardCheck, DollarSign, LogOut, Plus } from 'lucide-react';
import { BookingStatus, EquipmentStatus, UserRole, type AuthUserProfile } from '@vintage/shared';
import { apiDelete, apiGet, apiPatch, errorMessage } from '@/lib/api';
import { logoutAndWipe } from '@/lib/dal';
import type { BranchItem, EquipmentAssetItem, TrainerSessionItem } from '@/lib/types';
import { useRequireRole } from '@/lib/use-session';
import { BrandCrest } from '@/components/ui/BrandCrest';
import { Button } from '@/components/ui/Button';
import { SkeletonBlock } from '@/components/ui/Skeleton';
import { ToastBanner, type ToastState } from '@/components/ui/ToastBanner';
import { CancelSessionModal, SlotModal } from '@/components/trainer/TrainerModals';
import { EarningsTab, RosterTab, ScheduleTab } from '@/components/trainer/TrainerTabs';

const TRAINER_ROLES = [UserRole.TRAINER, UserRole.SUPER_ADMIN] as const;

const TABS = [
  { id: 'schedule', label: 'Schedule', icon: Calendar },
  { id: 'roster', label: 'Roster', icon: ClipboardCheck },
  { id: 'earnings', label: 'Earnings', icon: DollarSign },
] as const;
type TrainerTab = (typeof TABS)[number]['id'];

// Slot modal: `editing` null = new slot, a session = edit it. null state = no modal.
type ModalState = { kind: 'slot'; editing: TrainerSessionItem | null } | { kind: 'cancel'; session: TrainerSessionItem } | null;

export default function TrainerPage() {
  const router = useRouter();
  const user = useRequireRole(TRAINER_ROLES);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [sessions, setSessions] = useState<TrainerSessionItem[]>([]);
  const [equipment, setEquipment] = useState<EquipmentAssetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TrainerTab>('schedule');
  const [modal, setModal] = useState<ModalState>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const load = useCallback(async (me: AuthUserProfile) => {
    try {
      const [b, s, eq] = await Promise.all([
        apiGet<BranchItem[]>('/api/branches'),
        apiGet<TrainerSessionItem[]>('/api/scheduling/sessions'),
        apiGet<EquipmentAssetItem[]>('/api/facility/equipment').catch(() => []),
      ]);
      setBranches(b);
      setSessions(me.role === UserRole.SUPER_ADMIN ? s : s.filter((x) => x.trainerId === me.id));
      setEquipment(eq);
    } catch (err) {
      setToast({ type: 'error', message: errorMessage(err, 'Unable to load trainer schedule.') });
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void load(user).finally(() => setLoading(false));
  }, [user, load]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-obsidian p-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <SkeletonBlock className="h-20" />
          <SkeletonBlock className="h-44" />
        </div>
      </div>
    );
  }

  const reload = () => void load(user);
  const broken = equipment.filter((eq) => eq.status === EquipmentStatus.OUT_OF_ORDER);

  const removeSession = async (s: TrainerSessionItem) => {
    // Booked sessions need a reason (members are refunded and notified).
    if (s.confirmedCount > 0) return setModal({ kind: 'cancel', session: s });
    try {
      await apiDelete(`/api/scheduling/sessions/${s.id}`);
      setToast({ type: 'info', message: 'Unbooked slot removed.' });
      reload();
    } catch (err) {
      setToast({ type: 'error', message: errorMessage(err, 'Unable to delete slot.') });
    }
  };

  const toggleAttendance = async (bookingId: string, current: BookingStatus) => {
    const status = current === BookingStatus.ATTENDED ? BookingStatus.NO_SHOW : BookingStatus.ATTENDED;
    try {
      await apiPatch(`/api/scheduling/bookings/${bookingId}/attendance`, { status });
      setToast({ type: 'success', message: `Marked ${status}.` });
      reload();
    } catch (err) {
      setToast({ type: 'error', message: errorMessage(err, 'Unable to update attendance.') });
    }
  };

  return (
    <div className="min-h-screen bg-obsidian pb-24 text-chalk md:pb-12">
      <header className="sticky top-0 z-20 border-b border-steel bg-iron px-4 py-3">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-3">
            <BrandCrest size={42} alt="Vintage Aesthetics coach portal" />
            <div>
              <h1 className="font-display text-2xl leading-none font-extrabold uppercase">Coach</h1>
              <p className="text-xs text-chrome">{user.fullName} · {user.branchName ?? 'Coach'}</p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <Button onClick={() => setModal({ kind: 'slot', editing: null })} className="text-xs">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New slot
            </Button>
            <button
              type="button"
              onClick={() => void logoutAndWipe().then(() => router.push('/login'))}
              aria-label="Log out"
              className="flex h-12 w-12 items-center justify-center rounded-xl border border-steel text-chrome hover:border-crimson hover:text-chalk"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 pt-5">
        {broken.length > 0 ? (
          <div role="alert" className="flex items-start gap-3 rounded-2xl border-2 border-access-denied bg-access-denied/15 p-4">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-access-denied" aria-hidden="true" />
            <div>
              <p className="font-display text-lg font-extrabold text-access-denied uppercase">Equipment out of order</p>
              <p className="text-xs text-silver">
                {broken.map((eq) => `${eq.name} (${eq.zoneName})`).join(' · ')}. Adjust your programming.
              </p>
            </div>
          </div>
        ) : null}

        <div role="tablist" className="grid grid-cols-3 gap-2 rounded-2xl border border-steel bg-iron p-1.5">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold tracking-wider uppercase transition-colors ${
                tab === id ? 'bg-crimson text-white' : 'text-chrome hover:text-chalk'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'schedule' ? (
          <ScheduleTab sessions={sessions} onEdit={(s) => setModal({ kind: 'slot', editing: s })} onRemove={(s) => void removeSession(s)} />
        ) : tab === 'roster' ? (
          <RosterTab sessions={sessions} onToggleAttendance={(id, st) => void toggleAttendance(id, st)} />
        ) : (
          <EarningsTab sessions={sessions} />
        )}
      </main>

      {modal?.kind === 'slot' ? (
        <SlotModal
          session={modal.editing}
          trainerId={user.id}
          branches={branches}
          defaultBranchId={user.homeBranchId || branches[0]?.id || ''}
          onClose={() => setModal(null)}
          notify={setToast}
          onSaved={reload}
        />
      ) : null}
      {modal?.kind === 'cancel' ? (
        <CancelSessionModal session={modal.session} onClose={() => setModal(null)} notify={setToast} onCancelled={reload} />
      ) : null}

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
