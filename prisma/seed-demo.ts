// Demo activity seed for LOCAL testing only: random members, payments, gate taps,
// repair tickets and audit entries so dashboards are not empty.
// Run AFTER `prisma db seed`: `npm run db:demo` (re-runnable; DEMO_SEED=<n> changes the randomness).
import { randomUUID } from 'crypto';
import { Prisma, PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Every demo row id starts with this prefix, so a re-run can delete exactly what it created.
const PREFIX = 'de300000-';
const demoId = () => PREFIX + randomUUID().slice(9);

// Seeded PRNG (mulberry32) so the same DEMO_SEED gives the same data.
let state = Number(process.env.DEMO_SEED ?? 2026) >>> 0;
const rand = () => {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min;
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)];

const BRANCHES = [
  '10000000-0000-4000-8000-000000000001',
  '10000000-0000-4000-8000-000000000002',
  '10000000-0000-4000-8000-000000000003',
];
const STAFF = {
  admin: '30000000-0000-4000-8000-000000000001',
  deskGulshan: '30000000-0000-4000-8000-000000000002',
  deskDhanmondi: '30000000-0000-4000-8000-000000000003',
  trainerArif: '30000000-0000-4000-8000-000000000004',
};
const CANON = {
  farhana: { id: '30000000-0000-4000-8000-000000000006', card: 'VA-RFID-4092', status: 'ALLOWED' },
  tariq: { id: '30000000-0000-4000-8000-000000000008', card: 'VA-RFID-8841', status: 'DENIED_UNPAID' },
  kamrul: { id: '30000000-0000-4000-8000-000000000009', card: 'VA-RFID-5510', status: 'ALLOWED' },
};
const EQUIPMENT = ['60000000-0000-4000-8000-000000000001', '60000000-0000-4000-8000-000000000002'];

const FIRST = ['Abir', 'Sadia', 'Tanvir', 'Nadia', 'Rakib', 'Mim', 'Shuvo', 'Tasnim', 'Fahim', 'Jannat', 'Arman', 'Lamia', 'Sakib', 'Raisa', 'Mahin', 'Anika', 'Zubair', 'Nafisa', 'Ishraq', 'Sumaiya'];
const LAST = ['Rahman', 'Hossain', 'Islam', 'Ahmed', 'Chowdhury', 'Karim', 'Siddique', 'Kabir', 'Haque', 'Talukder', 'Sarkar', 'Mahmud'];
const METHODS = ['MOCK_BKASH', 'MOCK_BKASH', 'MOCK_NAGAD', 'MOCK_CARD', 'CASH'] as const;

const DAY = 86_400_000;
const now = new Date();
const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

/** A time on `daysAgo` between 6am and 10pm, never in the future. */
function visitTime(daysAgo: number): Date {
  const d = new Date(startOfToday.getTime() - daysAgo * DAY);
  // Weighted like a real floor: a morning peak, a quiet afternoon, a bigger evening peak.
  d.setHours(pick([6, 7, 7, 7, 8, 8, 9, 10, 11, 12, 13, 15, 16, 17, 17, 18, 18, 18, 19, 19, 19, 20, 20, 21]), int(0, 59), int(0, 59));
  return d > now ? new Date(now.getTime() - int(5, 90) * 60_000) : d;
}

async function wipePreviousDemo() {
  const where = { id: { startsWith: PREFIX } };
  await prisma.auditLog.deleteMany({ where });
  await prisma.equipmentTicket.deleteMany({ where });
  await prisma.attendanceLog.deleteMany({ where });
  await prisma.transaction.deleteMany({ where });
  await prisma.user.deleteMany({ where }); // cascades their cards, subscriptions, logs
}

async function main() {
  const plans = await prisma.membershipPlan.findMany();
  if (plans.length === 0) throw new Error('No plans found. Run `npx prisma db seed` first.');

  await wipePreviousDemo();
  const passwordHash = await bcrypt.hash('Vintage@2026', 10);

  const members: { id: string; branchId: string; card: string; denied: string | null }[] = [];
  const transactions: Prisma.TransactionCreateManyInput[] = [];
  const MEMBER_COUNT = 45;

  for (let i = 0; i < MEMBER_COUNT; i++) {
    const id = demoId();
    const branchId = pick(BRANCHES);
    const plan = pick(plans);
    const roll = rand();
    // ~75% paid, ~12% partial, ~8% overdue, ~5% frozen
    const paymentStatus = roll < 0.75 ? 'PAID' : roll < 0.87 ? 'PARTIAL' : roll < 0.95 ? 'OVERDUE' : 'FROZEN';
    const total = plan.priceBdt;
    const paid = paymentStatus === 'PAID' ? total : paymentStatus === 'PARTIAL' ? Math.round(total / 2) : paymentStatus === 'FROZEN' ? total : 0;
    const start = new Date(now.getTime() - int(1, (plan.durationDays ?? 30) - 1) * DAY);
    const end = new Date(start.getTime() + (plan.durationDays ?? 30) * DAY);
    const name = `${pick(FIRST)} ${pick(LAST)}`;
    const card = `VA-RFID-D${String(100 + i)}`;

    await prisma.user.create({
      data: {
        id,
        homeBranchId: branchId,
        role: 'MEMBER',
        status: paymentStatus === 'FROZEN' ? 'FROZEN' : 'ACTIVE',
        fullName: name,
        email: `demo${i + 1}@demo-gen.local`,
        phone: `+88019900${String(10000 + i)}`,
        passwordHash,
        parqWaiverSignedAt: start,
        loyaltyPoints: int(0, 900),
        churnRiskScore: Math.round(rand() * (paymentStatus === 'OVERDUE' ? 0.95 : 0.55) * 100) / 100,
        healthScore: int(55, 100),
        createdAt: start,
        accessCards: { create: { id: demoId(), cardUid: card } },
        subscriptions: {
          create: {
            id: demoId(),
            planId: plan.id,
            startDate: start,
            endDate: end,
            nextBillingDate: end,
            paymentStatus,
            totalAmountBdt: total,
            paidAmountBdt: paid,
            dueAmountBdt: total - paid,
            remainingCredits: int(0, plan.sessionCredits ?? 0),
            ...(paymentStatus === 'FROZEN'
              ? { frozenFrom: new Date(now.getTime() - 3 * DAY), frozenUntil: new Date(now.getTime() + 10 * DAY) }
              : {}),
          },
        },
      },
    });

    const denied = paymentStatus === 'OVERDUE' ? 'DENIED_UNPAID' : paymentStatus === 'FROZEN' ? 'DENIED_FROZEN' : null;
    members.push({ id, branchId, card, denied });

    if (paid > 0) {
      transactions.push({
        id: demoId(),
        invoiceNumber: `DEMO-INV-${String(i + 1).padStart(4, '0')}`,
        userId: id,
        type: 'MEMBERSHIP',
        paymentMethod: pick(METHODS),
        amountBdt: paid,
        status: 'CLEARED',
        gatewayRef: `MOCK-${int(100000, 999999)}`,
        collectedByStaffId: branchId === BRANCHES[1] ? STAFF.deskDhanmondi : STAFF.deskGulshan,
        createdAt: start > now ? now : start,
      });
    }
    // Extra PT packs and retail so revenue is not only memberships.
    if (rand() < 0.3) {
      transactions.push({
        id: demoId(),
        invoiceNumber: `DEMO-INV-X${String(i + 1).padStart(4, '0')}`,
        userId: id,
        type: pick(['PT_PACKAGE', 'POS_RETAIL', 'POS_RETAIL'] as const),
        paymentMethod: pick(METHODS),
        amountBdt: pick([450, 800, 1200, 6000, 12000]),
        status: 'CLEARED',
        createdAt: visitTime(int(0, 20)),
      });
    }
  }
  await prisma.transaction.createMany({ data: transactions });

  // Gate taps over the last 8 weeks, enough for the club page's busy hours; denied members bounce at the gate.
  const logs: Prisma.AttendanceLogCreateManyInput[] = [];
  const visitors = [
    ...members,
    ...Object.values(CANON).map((c) => ({ id: c.id, branchId: BRANCHES[0], card: c.card, denied: c.status === 'ALLOWED' ? null : c.status })),
  ];
  for (let daysAgo = 55; daysAgo >= 0; daysAgo--) {
    for (const m of visitors) {
      if (rand() > (m.denied ? 0.12 : 0.45)) continue;
      const scannedAt = visitTime(daysAgo);
      const stillInside = daysAgo === 0 && now.getTime() - scannedAt.getTime() < 90 * 60_000;
      logs.push({
        id: demoId(),
        userId: m.id,
        // ~8% of allowed visits are roaming taps at another branch
        branchId: !m.denied && rand() < 0.08 ? pick(BRANCHES) : m.branchId,
        cardUidScanned: m.card,
        scannedAt,
        checkedOutAt: m.denied || stillInside ? null : new Date(scannedAt.getTime() + int(45, 110) * 60_000),
        entryStatus: m.denied ?? 'ALLOWED',
      });
    }
  }
  // Two front-desk overrides today, with matching audit entries.
  const overrides = members.filter((m) => m.denied === 'DENIED_UNPAID').slice(0, 2);
  const audits: Prisma.AuditLogCreateManyInput[] = [];
  for (const m of overrides) {
    const logId = demoId();
    const desk = m.branchId === BRANCHES[1] ? STAFF.deskDhanmondi : STAFF.deskGulshan;
    logs.push({
      id: logId,
      userId: m.id,
      branchId: m.branchId,
      cardUidScanned: m.card,
      scannedAt: visitTime(0),
      entryStatus: 'MANUAL_OVERRIDE',
      overrideById: desk,
      overrideReason: 'Promised payment today',
      overrideNotes: 'Demo seed override',
    });
    audits.push({
      id: demoId(),
      actorId: desk,
      branchId: m.branchId,
      action: 'GATE_OVERRIDE',
      entityType: 'AttendanceLog',
      entityId: logId,
      metadataJson: JSON.stringify({ reason: 'Promised payment today' }),
      createdAt: visitTime(0),
    });
  }
  await prisma.attendanceLog.createMany({ data: logs });

  const partial = transactions.find((t) => t.type === 'MEMBERSHIP');
  if (partial) {
    audits.push({
      id: demoId(),
      actorId: STAFF.deskGulshan,
      branchId: BRANCHES[0],
      action: 'PARTIAL_DUE_PAID',
      entityType: 'Transaction',
      entityId: partial.id!,
      metadataJson: JSON.stringify({ amountBdt: partial.amountBdt }),
      createdAt: visitTime(1),
    });
  }
  await prisma.auditLog.createMany({ data: audits });

  await prisma.equipmentTicket.createMany({
    data: [
      { id: demoId(), equipmentId: EQUIPMENT[0], reportedById: STAFF.trainerArif, description: 'Belt slipping above 12 km/h', status: 'OPEN', createdAt: visitTime(0) },
      { id: demoId(), equipmentId: EQUIPMENT[1], reportedById: CANON.farhana.id, description: 'J-hook pin loose on left upright', status: 'IN_PROGRESS', createdAt: visitTime(2) },
      { id: demoId(), equipmentId: EQUIPMENT[0], reportedById: STAFF.deskGulshan, description: 'Console screen flickering', status: 'RESOLVED', createdAt: visitTime(6), resolvedAt: visitTime(4) },
    ],
  });

  const today = logs.filter((l) => new Date(l.scannedAt as Date) >= startOfToday).length;
  const revenue = transactions.reduce((s, t) => s + t.amountBdt, 0);
  console.log(
    `Demo activity ready: ${MEMBER_COUNT} members, ${transactions.length} payments (${revenue.toLocaleString('en-US')} BDT), ` +
      `${logs.length} gate taps (${today} today), ${audits.length} audit entries, 3 repair tickets.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
