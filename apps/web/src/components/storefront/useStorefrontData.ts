'use client';

import { useEffect, useState } from 'react';
import { apiGet } from '@/lib/api';
import { FALLBACK_BRANCHES, FALLBACK_PLANS } from '@/lib/fallback-data';
import type { BranchItem, MembershipPlanItem } from '@/lib/types';

/** Live branches and plans, starting from (and falling back to) the static seed copy. */
export function useStorefrontData() {
  const [branches, setBranches] = useState<BranchItem[]>(FALLBACK_BRANCHES);
  const [plans, setPlans] = useState<MembershipPlanItem[]>(FALLBACK_PLANS);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let mounted = true;
    void Promise.all([
      apiGet<BranchItem[]>('/api/branches').catch(() => null),
      apiGet<MembershipPlanItem[]>('/api/billing/plans').catch(() => null),
    ]).then(([branchRes, planRes]) => {
      if (!mounted) return;
      if (Array.isArray(branchRes) && branchRes.length > 0) {
        // The API omits marketing fields (hours, coaches) for some branches; keep the seed copy for those.
        setBranches(
          branchRes.map((b) => {
            const fallback = FALLBACK_BRANCHES.find((fb) => fb.code === b.code);
            return {
              ...fallback,
              ...b,
              staffedHours: b.staffedHours ?? fallback?.staffedHours,
              coaches: b.coaches?.length ? b.coaches : fallback?.coaches,
            };
          }),
        );
        setLive(true);
      }
      if (Array.isArray(planRes) && planRes.length > 0) setPlans(planRes);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return { branches, plans, live };
}
