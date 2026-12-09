import { MembershipPlan, Subscription, User } from '@prisma/client';
import {
  BUSINESS_RULES,
  EntryStatus,
  PaymentStatus,
  UserStatus,
} from '@vintage/shared';

export interface MembershipDenial {
  entryStatus: EntryStatus;
  reason: string;
}

/**
 * Membership rules shared by the gate and class booking: account status, plan expiry,
 * dues, roaming and off-peak hours. Returns null when the member may train at `branchId` at `at`.
 */
export function membershipDenial(
  user: Pick<User, 'status' | 'homeBranchId'>,
  latestSub: (Subscription & { plan: MembershipPlan }) | null,
  branchId: string,
  at: Date,
): MembershipDenial | null {
  if (
    user.status === UserStatus.FROZEN ||
    user.status === UserStatus.SUSPENDED ||
    user.status === UserStatus.INACTIVE ||
    latestSub?.paymentStatus === PaymentStatus.FROZEN
  ) {
    return {
      entryStatus: EntryStatus.DENIED_FROZEN,
      reason: 'Membership or account is currently frozen/suspended',
    };
  }
  if (
    !latestSub ||
    latestSub.paymentStatus === PaymentStatus.CANCELLED ||
    latestSub.endDate.getTime() < at.getTime()
  ) {
    return {
      entryStatus: EntryStatus.DENIED_EXPIRED,
      reason: latestSub
        ? 'Membership subscription has expired'
        : 'No active membership subscription found',
    };
  }
  if (latestSub.paymentStatus === PaymentStatus.OVERDUE) {
    return {
      entryStatus: EntryStatus.DENIED_UNPAID,
      reason: `Outstanding dues of ${latestSub.dueAmountBdt} BDT`,
    };
  }
  if (
    latestSub.paymentStatus === PaymentStatus.PARTIAL &&
    at.getTime() - latestSub.startDate.getTime() >
      BUSINESS_RULES.PARTIAL_PAYMENT_GRACE_DAYS * 86_400_000
  ) {
    return {
      entryStatus: EntryStatus.DENIED_UNPAID,
      reason: `Partial payment 7-day grace expired (${latestSub.dueAmountBdt} BDT due)`,
    };
  }
  if (!latestSub.plan.roamingEnabled && user.homeBranchId !== branchId) {
    return {
      entryStatus: EntryStatus.DENIED_WRONG_BRANCH,
      reason: 'Plan does not include multi-branch roaming',
    };
  }
  if (latestSub.plan.offPeakOnly) {
    const dhakaHour = (at.getUTCHours() + 6) % 24;
    const startHour =
      latestSub.plan.offPeakStartHour ?? BUSINESS_RULES.OFF_PEAK_START_HOUR;
    const endHour =
      latestSub.plan.offPeakEndHour ?? BUSINESS_RULES.OFF_PEAK_END_HOUR;
    if (dhakaHour < startHour || dhakaHour >= endHour) {
      return {
        entryStatus: EntryStatus.DENIED_EXPIRED,
        reason: `Off-peak plan valid ${startHour}:00–${endHour}:00 Dhaka time`,
      };
    }
  }
  return null;
}
