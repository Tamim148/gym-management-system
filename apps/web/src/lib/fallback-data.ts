import { BRANCH_CODES, BillingCycle } from '@vintage/shared';
import type { BranchItem, MembershipPlanItem } from './types';

// Shown when the API is unreachable (static preview, cold Render start). Mirrors prisma/seed.ts.
// Branch details, coaches and prices are not final: see apps/web/PRODUCT.md.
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
    coaches: [
      { id: 'c1', fullName: 'Coach Arif Rahman', specialty: 'Strength & Hypertrophy', branchCode: BRANCH_CODES.GULSHAN },
      { id: 'c2', fullName: 'Coach Nabila Karim', specialty: 'Athletic Conditioning', branchCode: BRANCH_CODES.GULSHAN },
    ],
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
    coaches: [
      { id: 'c3', fullName: 'Coach Tariqul Hasan', specialty: 'Powerlifting & Squat', branchCode: BRANCH_CODES.DHANMONDI },
      { id: 'c4', fullName: 'Coach Samira Chowdhury', specialty: 'Mobility & HIIT', branchCode: BRANCH_CODES.DHANMONDI },
    ],
  },
  {
    id: '10000000-0000-4000-8000-000000000003',
    code: BRANCH_CODES.UTTARA,
    name: 'Uttara Sector-7 Studio',
    address: 'Road 18, Sector 7, Uttara, Dhaka 1230',
    maxOccupancy: 60,
    currentOccupancy: 19,
    edgeNodeOnline: true,
    staffedHours: '07:00 AM – 10:30 PM (24/7 Member RFID)',
    coaches: [
      { id: 'c5', fullName: 'Coach Farhan Mahmud', specialty: 'Olympic Lifting', branchCode: BRANCH_CODES.UTTARA },
      { id: 'c6', fullName: 'Coach Zara Hossain', specialty: 'Metabolic Burn', branchCode: BRANCH_CODES.UTTARA },
    ],
  },
];

export const FALLBACK_PLANS: MembershipPlanItem[] = [
  {
    id: '20000000-0000-4000-8000-000000000001',
    name: 'Off-Peak Iron (1 PM–3 PM)',
    billingCycle: BillingCycle.MONTHLY,
    priceBdt: 2500,
    durationDays: 30,
    sessionCredits: 4,
    roamingEnabled: false,
    offPeakOnly: true,
    offPeakStartHour: 13,
    offPeakEndHour: 15,
  },
  {
    id: '20000000-0000-4000-8000-000000000002',
    name: 'Monthly Home Club',
    billingCycle: BillingCycle.MONTHLY,
    priceBdt: 3500,
    durationDays: 30,
    sessionCredits: 6,
    roamingEnabled: false,
    offPeakOnly: false,
  },
  {
    id: '20000000-0000-4000-8000-000000000003',
    name: 'Quarterly Iron Standard',
    billingCycle: BillingCycle.QUARTERLY,
    priceBdt: 9500,
    durationDays: 90,
    sessionCredits: 18,
    roamingEnabled: false,
    offPeakOnly: false,
  },
  {
    id: '20000000-0000-4000-8000-000000000004',
    name: '3-Branch Roaming VIP',
    billingCycle: BillingCycle.QUARTERLY,
    priceBdt: 14500,
    durationDays: 90,
    sessionCredits: 30,
    roamingEnabled: true,
    offPeakOnly: false,
  },
];
