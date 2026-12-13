'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, UserPlus, Volume2, VolumeX } from 'lucide-react';
import {
  SOCKET_EVENTS,
  UserRole,
  type AccessVerifyResult,
  type MemberQuickProfile,
} from '@vintage/shared';
import { apiGet, errorMessage } from '@/lib/api';
import { getRealtimeSocket } from '@/lib/socket';
import type { AttendanceLogItem, BranchItem, MembershipPlanItem, UserSummaryItem } from '@/lib/types';
import { useRequireRole } from '@/lib/use-session';
import { PortalShell } from '@/components/layout/PortalShell';
import { MockCheckoutModal } from '@/components/billing/MockCheckoutModal';
import { Button } from '@/components/ui/Button';
import { SkeletonBlock } from '@/components/ui/Skeleton';
import { ToastBanner, type ToastState } from '@/components/ui/ToastBanner';
import { EntryStream } from '@/components/desk/EntryStream';
import { QuickProfilePanel } from '@/components/desk/QuickProfilePanel';
import { OverrideModal, ReplaceCardModal, SettleDueModal, WalkInModal } from '@/components/desk/DeskModals';
import { isDeniedStatus, playDenialBeep } from '@/components/desk/desk-utils';

const DESK_ROLES = [UserRole.FRONT_DESK, UserRole.BRANCH_MANAGER, UserRole.SUPER_ADMIN] as const;

type DeskModal = 'collect' | 'checkout' | 'override' | 'replace' | 'walkin' | null;

export default function DeskPage() {
  const user = useRequireRole(DESK_ROLES);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [plans, setPlans] = useState<MembershipPlanItem[]>([]);
  const [logs, setLogs] = useState<AttendanceLogItem[]>([]);
  const [members, setMembers] = useState<UserSummaryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [profile, setProfile] = useState<MemberQuickProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [modal, setModal] = useState<DeskModal>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const loadProfile = useCallback(async (userId: string) => {
    setProfileLoading(true);
    try {
      setProfile(await apiGet<MemberQuickProfile>(`/api/users/${userId}/quick-profile`));
    } catch (err) {
      setToast({ type: 'error', message: errorMessage(err, 'Unable to load member profile.') });
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const loadWorkspace = useCallback(async (branchId: string) => {
    try {
      const q = encodeURIComponent(branchId);
      const [accessLogs, userList, planList] = await Promise.all([
        apiGet<AttendanceLogItem[]>(`/api/access/logs?branchId=${q}`),
        apiGet<UserSummaryItem[]>(`/api/users?branchId=${q}`),
        apiGet<MembershipPlanItem[]>('/api/billing/plans'),
      ]);
      setLogs(accessLogs);
      setMembers(userList.filter((u) => u.role === UserRole.MEMBER));
      setPlans(planList);
    } catch (err) {
      setToast({ type: 'error', message: errorMessage(err, 'Failed to load front-desk records.') });
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      try {
        const branchList = await apiGet<BranchItem[]>('/api/branches');
        setBranches(branchList);
        const initial = user.homeBranchId || branchList[0]?.id || '';
        setSelectedBranchId(initial);
        if (initial) await loadWorkspace(initial);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, loadWorkspace]);

  // Live turnstile and occupancy feed.
  useEffect(() => {
    if (!user) return;
    const socket = getRealtimeSocket();

    const onAccessEvent = (event: AccessVerifyResult) => {
      if (selectedBranchId && event.branchId !== selectedBranchId && user.role !== UserRole.SUPER_ADMIN) return;
      const next: AttendanceLogItem = {
        id: event.attendanceLogId,
        branchId: event.branchId,
        userId: event.userId ?? null,
        memberName: event.memberName ?? 'Unknown Card',
        entryStatus: event.entryStatus,
        reason: event.reason,
        planName: event.planName ?? null,
        dueAmountBdt: event.dueAmountBdt ?? null,
        scannedAt: event.scannedAt,
      };
      setLogs((prev) => [next, ...prev.filter((l) => l.id !== next.id)].slice(0, 60));
      if (isDeniedStatus(event.entryStatus)) {
        if (soundEnabled) playDenialBeep();
        if (event.userId) void loadProfile(event.userId);
      }
    };

    const onOccupancy = (p: { branchId: string; currentOccupancy: number; edgeNodeOnline?: boolean }) => {
      setBranches((prev) =>
        prev.map((b) =>
          b.id === p.branchId
            ? {
                ...b,
                currentOccupancy: p.currentOccupancy,
                ...(typeof p.edgeNodeOnline === 'boolean' ? { edgeNodeOnline: p.edgeNodeOnline } : {}),
              }
            : b,
        ),
      );
    };

    socket.on(SOCKET_EVENTS.ACCESS_EVENT, onAccessEvent);
    socket.on(SOCKET_EVENTS.OCCUPANCY_UPDATE, onOccupancy);
    return () => {
      socket.off(SOCKET_EVENTS.ACCESS_EVENT, onAccessEvent);
      socket.off(SOCKET_EVENTS.OCCUPANCY_UPDATE, onOccupancy);
    };
  }, [user, selectedBranchId, soundEnabled, loadProfile]);

  const activeBranch = branches.find((b) => b.id === selectedBranchId) ?? branches[0] ?? null;

  // Denied taps pinned on top so reception never misses one.
  const orderedLogs = useMemo(
    () => [...logs.filter((l) => isDeniedStatus(l.entryStatus)), ...logs.filter((l) => !isDeniedStatus(l.entryStatus))],
    [logs],
  );

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return members.slice(0, 8);
    return members
      .filter((m) =>
        [m.fullName, m.phone, m.email, m.activeCardUid].some((v) => v?.toLowerCase().includes(q)),
      )
      .slice(0, 10);
  }, [members, searchQuery]);

  if (loading || !user) {
    return (
      <div data-theme="light" className="min-h-screen bg-obsidian p-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <SkeletonBlock className="h-16" />
          <div className="grid gap-4 lg:grid-cols-12">
            <SkeletonBlock className="h-[460px] lg:col-span-8" />
            <SkeletonBlock className="h-[460px] lg:col-span-4" />
          </div>
        </div>
      </div>
    );
  }

  const refreshProfile = () => profile && void loadProfile(profile.id);
  const closeModal = () => setModal(null);
  const hasDue = (profile?.subscription?.dueAmountBdt ?? 0) > 0;

  return (
    <PortalShell
      user={user}
      branches={branches}
      selectedBranchId={selectedBranchId}
      onSelectBranch={(id) => {
        setSelectedBranchId(id);
        void loadWorkspace(id);
      }}
      title="Front desk"
      subtitle="Live gate taps, overrides and due collection"
      headerActions={
        <>
          <Button
            variant="secondary"
            onClick={() => setSoundEnabled((s) => !s)}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Mute denial chime' : 'Enable denial chime'}
            className="text-xs"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-crimson" /> : <VolumeX className="h-4 w-4" />}
            Chime
          </Button>
          <Button onClick={() => setModal('walkin')} className="text-xs">
            <UserPlus className="h-4 w-4" aria-hidden="true" />
            Walk-in
          </Button>
        </>
      }
    >
      <div className="va-card mb-5 p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search members</span>
            <Search className="pointer-events-none absolute top-3.5 left-3.5 h-5 w-5 text-chrome" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, phone, email or RFID UID (e.g. Tariq, VA-RFID-8841)"
              className="va-field pl-11"
            />
          </label>
          <Button variant="secondary" onClick={() => activeBranch && void loadWorkspace(activeBranch.id)} className="text-xs">
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {filteredMembers.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => void loadProfile(m.id)}
              aria-pressed={profile?.id === m.id}
              className={`min-h-10 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                profile?.id === m.id ? 'border-crimson bg-crimson text-white' : 'border-steel bg-obsidian text-silver hover:border-crimson'
              }`}
            >
              {m.fullName} · {m.phone}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <EntryStream logs={orderedLogs} onInspect={(id) => void loadProfile(id)} />
        <QuickProfilePanel
          profile={profile}
          loading={profileLoading}
          onCollect={() => setModal(hasDue ? 'collect' : 'checkout')}
          onOverride={() => setModal('override')}
          onReplaceCard={() => setModal('replace')}
        />
      </div>

      {modal === 'collect' && profile ? (
        <SettleDueModal profile={profile} onClose={closeModal} notify={setToast} onDone={refreshProfile} />
      ) : null}
      {modal === 'override' && profile && activeBranch ? (
        <OverrideModal
          profile={profile}
          branch={activeBranch}
          onClose={closeModal}
          notify={setToast}
          onDone={() => {
            refreshProfile();
            void loadWorkspace(activeBranch.id);
          }}
        />
      ) : null}
      {modal === 'replace' && profile ? (
        <ReplaceCardModal profile={profile} onClose={closeModal} notify={setToast} onDone={refreshProfile} />
      ) : null}
      {modal === 'walkin' && activeBranch ? (
        <WalkInModal
          branch={activeBranch}
          onClose={closeModal}
          notify={setToast}
          onCreated={(id) => {
            void loadWorkspace(activeBranch.id);
            if (id) void loadProfile(id);
          }}
        />
      ) : null}
      <MockCheckoutModal
        open={modal === 'checkout'}
        onClose={closeModal}
        plan={plans[0] ?? null}
        targetUserId={profile?.id}
        targetUserName={profile?.fullName}
        initialTab="CASH"
        onSuccess={refreshProfile}
      />

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </PortalShell>
  );
}
