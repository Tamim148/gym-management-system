import { BRANCH_CODES, BillingCycle } from '@vintage/shared';
import type { BranchItem, MembershipPlanItem } from './types';

// Shown when the API is unreachable (static preview, cold Render start). Mirrors prisma/seed.ts.
// Keep plan ids, names and prices identical to that file, and list plans by price like the API does.
// Branch details and prices are not final: see apps/web/PRODUCT.md.
export const FALLBACK_BRANCHES: BranchItem[] = [
  {
    id: '10000000-0000-4000-8000-000000000001',
    code: BRANCH_CODES.GULSHAN,
    name: 'Gulshan-1 Flagship',
    address: 'Road 12, Gulshan-1, Dhaka 1212',
    maxOccupancy: 80,
    currentOccupancy: 34,
    edgeNodeOnline: true,
    staffedHours: '06:00 AM – 11:00 PM (24/7 Member RFID)',
  },
  {
    id: '10000000-0000-4000-8000-000000000002',
    code: BRANCH_CODES.DHANMONDI,
    name: 'Dhanmondi Iron Club',
    address: 'Satmasjid Road, Dhanmondi 27, Dhaka 1209',
    maxOccupancy: 70,
    currentOccupancy: 28,
    edgeNodeOnline: true,
    staffedHours: '06:00 AM – 11:00 PM (24/7 Member RFID)',
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    code: BRANCH_CODES.UTTARA,
    name: 'Uttara Sector-7 Studio',
    address: 'Road 18, Sector 7, Uttara, Dhaka 1230',
    maxOccupancy: 60,
    currentOccupancy: 19,
    edgeNodeOnline: true,
    staffedHours: '06:00 AM – 11:00 PM (24/7 Member RFID)',
  },
];

export const FALLBACK_PLANS: MembershipPlanItem[] = [
  {
    id: '20000000-0000-4000-8000-000000000003',
    name: 'Off-Peak Iron Saver (1 PM - 3 PM)',
    billingCycle: BillingCycle.MONTHLY,
    priceBdt: 2400,
    durationDays: 30,
    roamingEnabled: false,
    offPeakOnly: true,
    offPeakStartHour: 13,
    offPeakEndHour: 15,
  },
  {
    id: '20000000-0000-4000-8000-000000000001',
    name: 'Monthly Standard (Single Branch)',
    billingCycle: BillingCycle.MONTHLY,
    priceBdt: 3500,
    durationDays: 30,
    roamingEnabled: false,
    offPeakOnly: false,
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    name: 'All-Access VIP (All 3 Branches)',
    billingCycle: BillingCycle.MONTHLY,
    priceBdt: 5500,
    durationDays: 30,
    roamingEnabled: true,
    offPeakOnly: false,
  },
  {
    id: '20000000-0000-4000-8000-000000000004',
    name: '10-Session Personal Training Pack',
    billingCycle: BillingCycle.SESSION_PACK,
    priceBdt: 12000,
    durationDays: 90,
    sessionCredits: 10,
    roamingEnabled: true,
    offPeakOnly: false,
  },
];
