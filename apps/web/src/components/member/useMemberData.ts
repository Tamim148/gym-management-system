'use client';

import { useCallback, useEffect, useState } from 'react';
import type { AuthUserProfile, MemberQuickProfile } from '@vintage/shared';
import { apiGet } from '@/lib/api';
import type {
  BranchItem,
  CampaignItem,
  MembershipPlanItem,
  SmartLockerItem,
  SubscriptionItem,
  TrainerSessionItem,
  UserSummaryItem,
} from '@/lib/types';

/** Everything the member PWA shows. Failures keep the last data (the QR pass works offline). */
export function useMemberData(user: AuthUserProfile | null) {
  const [loading, setLoading] = useState(true);
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [branchId, setBranchId] = useState('');
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [plans, setPlans] = useState<MembershipPlanItem[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [profile, setProfile] = useState<MemberQuickProfile | null>(null);
  const [family, setFamily] = useState<UserSummaryItem[]>([]);
  const [sessions, setSessions] = useState<TrainerSessionItem[]>([]);
  const [lockers, setLockers] = useState<SmartLockerItem[]>([]);

  const loadBranchData = useCallback(async (id: string) => {
    const q = encodeURIComponent(id);
    const [s, l] = await Promise.all([
      apiGet<TrainerSessionItem[]>(`/api/scheduling/sessions?branchId=${q}`).catch(() => []),
      apiGet<SmartLockerItem[]>(`/api/facility/lockers?branchId=${q}`).catch(() => []),
    ]);
    setSessions(s);
    setLockers(l);
  }, []);

  const reload = useCallback(
    async (preferredBranchId?: string) => {
      if (!user) return;
      try {
        const [b, subs, p, c, prof, users] = await Promise.all([
          apiGet<BranchItem[]>('/api/branches'),
          apiGet<SubscriptionItem[]>('/api/billing/subscriptions'),
          apiGet<MembershipPlanItem[]>('/api/billing/plans'),
          apiGet<CampaignItem[]>('/api/billing/campaigns'),
          apiGet<MemberQuickProfile>(`/api/users/${user.id}/quick-profile`).catch(() => null),
          apiGet<UserSummaryItem[]>('/api/users').catch(() => []),
        ]);
        const target = preferredBranchId || user.homeBranchId || b[0]?.id || '';
        setBranches(b);
        setBranchId(target);
        setSubscriptions(subs);
        setPlans(p);
        setCampaigns(c.filter((x) => x.isActive));
        setProfile(prof);
        setFamily(users.filter((u) => u.primaryPayerId === user.id));
        if (target) await loadBranchData(target);
      } catch {
        // Offline: keep whatever is already on screen.
      }
    },
    [user, loadBranchData],
  );

  useEffect(() => {
    if (!user) return;
    void reload().finally(() => setLoading(false));
  }, [user, reload]);

  const changeBranch = (id: string) => {
    setBranchId(id);
    void loadBranchData(id);
  };

  const sub = subscriptions[0] ?? null;
  const profileSub = profile?.subscription ?? null;
  // The billing list and the quick profile can each be missing offline; read from whichever exists.
  const membership =
    sub || profileSub
      ? {
          id: sub?.id ?? profileSub!.id,
          planName: sub?.planName ?? sub?.plan?.name ?? profileSub?.planName ?? 'Vintage Member',
          endDate: sub?.endDate ?? profileSub!.endDate,
          dueAmountBdt: sub?.dueAmountBdt ?? profileSub?.dueAmountBdt ?? 0,
          paymentStatus: sub?.paymentStatus ?? profileSub?.paymentStatus,
        }
      : null;

  return {
    loading,
    branches,
    branchId,
    activeBranch: branches.find((b) => b.id === branchId) ?? branches[0] ?? null,
    changeBranch,
    plans,
    campaigns,
    profile,
    family,
    sessions,
    lockers,
    membership,
    reload: () => void reload(branchId),
  };
}

export type MemberData = ReturnType<typeof useMemberData>;
