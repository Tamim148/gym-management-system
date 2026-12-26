'use client';

import { useEffect, useState } from 'react';
import { apiGet } from '@/lib/api';
import { FALLBACK_BRANCHES, FALLBACK_PLANS } from '@/lib/fallback-data';
import type { BranchItem, MembershipPlanItem } from '@/lib/types';

/**
 * Live branches and plans. Branches start from the static seed copy; plans stay null until the API answers or fails,
 * so a visitor never sees one price turn into another.
 */
export function useStorefrontData() {
  const [branches, setBranches] = useState<BranchItem[]>(FALLBACK_BRANCHES);
  const [plans, setPlans] = useState<MembershipPlanItem[] | null>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      apiGet<BranchItem[]>('/api/branches').catch(() => null),
      apiGet<MembershipPlanItem[]>('/api/billing/plans').catch(() => null),
    ]).then(([branchRes, planRes]) => {
      if (!mounted) return;
      if (Array.isArray(branchRes) && branchRes.length > 0) {
        // Older API builds omit staffedHours; keep the seed copy for those.
        setBranches(
          branchRes.map((b) => {
            const fallback = FALLBACK_BRANCHES.find((fb) => fb.code === b.code);
            return {
              ...fallback,
              ...b,
              staffedHours: b.staffedHours ?? fallback?.staffedHours,
            };
          }),
        );
        setLive(true);
      }
      setPlans(Array.isArray(planRes) && planRes.length > 0 ? planRes : FALLBACK_PLANS);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return { branches, plans, live };
}
