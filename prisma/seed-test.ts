// API test fixtures for LOCAL testing only: one named Bengali persona per edge case, with fixed ids,
// so tests/api/run-api-tests.ts and docs/testing/API_TEST_CASES.md can reference them.
// Run AFTER `prisma db seed`: `npm run db:test-seed` (re-runnable: it wipes and recreates its own rows).
// Every persona logs in with password Vintage@2026.
import { Prisma, PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// All fixture ids share this prefix (valid v4 UUIDs), so a re-run deletes exactly what it made.
const PREFIX = '7e570000-0000-4000-8000-';
const id = (n: number) => PREFIX + String(n).padStart(12, '0');
// Users the API test run creates (register/onboard) use this phone range and email domain.
export const TEST_PHONE_PREFIX = '+88017990';
export const TEST_EMAIL_DOMAIN = '@test.vintage.local';

const B = {
  G: '10000000-0000-4000-8000-000000000001', // Gulshan-1
  D: '10000000-0000-4000-8000-000000000002', // Dhanmondi
  U: '10000000-0000-4000-8000-000000000003', // Uttara
};
const PLAN = {
  STD: '20000000-0000-4000-8000-000000000001', // 3,500 single branch
  VIP: '20000000-0000-4000-8000-000000000002', // 5,500 roaming
  OFFPEAK: '20000000-0000-4000-8000-000000000003', // 2,400, 13:00-15:00
  PT10: '20000000-0000-4000-8000-000000000004', // 12,000, 10 credits
};
const PRICE = { [PLAN.STD]: 3500, [PLAN.VIP]: 5500, [PLAN.OFFPEAK]: 2400, [PLAN.PT10]: 12000 };
const TRAINER_ARIF = '30000000-0000-4000-8000-000000000004';
const TRAINER_IMRAN = '30000000-0000-4000-8000-000000000005';

const DAY = 86_400_000;
const now = Date.now();
const at = (ms: number) => new Date(now + ms);
/** A Dhaka wall-clock time `days` from today (Dhaka is UTC+6, no DST). */
function dhaka(days: number, hour: number, minute = 0): Date {
  const d = new Date(now + days * DAY);
  d.setUTCHours(hour - 6, minute, 0, 0);
  return d;
}

type Sub = { plan: string; status: string; startDaysAgo?: number; endInDays?: number; paid?: number; credits?: number };
type Persona = {
  n: number;
  key: string;
  name: string;
  role?: string;
  branch: string;
  status?: string;
  card?: string;
  cardStatus?: string;
  sub?: Sub;
  payer?: number;
  churn?: number;
  extra?: Partial<Prisma.UserCreateInput>;
};

// n = id suffix; phone = +88017990001nn; email = <key>@test.vintage.local
export const PERSONAS: Persona[] = [
  // ---- Staff ----
  { n: 1, key: 'manager.gulshan', name: 'Shafiqul Alam', role: 'BRANCH_MANAGER', branch: B.G },
  { n: 2, key: 'manager.dhanmondi', name: 'Rokeya Begum', role: 'BRANCH_MANAGER', branch: B.D },
  { n: 3, key: 'desk.uttara', name: 'Sumon Mia', role: 'FRONT_DESK', branch: B.U },
  { n: 4, key: 'trainer.uttara', name: 'Coach Shirin Akter', role: 'TRAINER', branch: B.U, extra: { specializationsCsv: 'Yoga,Mobility', certifications: 'RYT-200', commissionRatePct: 40 } },
  { n: 5, key: 'trainer.jahid', name: 'Coach Jahid Hasan', role: 'TRAINER', branch: B.G, extra: { specializationsCsv: 'Powerlifting,PT', certifications: 'NASM CPT', commissionRatePct: 40 } },
  { n: 6, key: 'manager.uttara', name: 'Anwar Hossain', role: 'BRANCH_MANAGER', branch: B.U },
  { n: 7, key: 'desk.victim', name: 'Mosharraf Hossain', role: 'FRONT_DESK', branch: B.G }, // target of the anonymize-staff probe

  // ---- Members: gate decisions ----
  { n: 11, key: 'tahmina', name: 'Tahmina Akter', branch: B.G, card: 'TST-RFID-1001', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 12, key: 'ariful', name: 'আরিফুল ইসলাম', branch: B.D, card: 'TST-RFID-1002', sub: { plan: PLAN.VIP, status: 'PAID' } },
  { n: 13, key: 'mahbub', name: 'Mahbub Alam', branch: B.G, card: 'TST-RFID-1003', sub: { plan: PLAN.STD, status: 'OVERDUE', paid: 0, startDaysAgo: 20 }, churn: 0.82 },
  { n: 14, key: 'nasrin', name: 'Nasrin Sultana', branch: B.G, card: 'TST-RFID-1004', sub: { plan: PLAN.STD, status: 'PARTIAL', paid: 2000, startDaysAgo: 2 } },
  { n: 15, key: 'jahangir', name: 'Jahangir Kabir', branch: B.G, card: 'TST-RFID-1005', sub: { plan: PLAN.STD, status: 'PARTIAL', paid: 1500, startDaysAgo: 12 } },
  { n: 16, key: 'shirin', name: 'Shirin Sultana', branch: B.D, status: 'FROZEN', card: 'TST-RFID-1006', sub: { plan: PLAN.STD, status: 'FROZEN' } },
  { n: 17, key: 'habibur', name: 'Habibur Rahman', branch: B.U, card: 'TST-RFID-1007', sub: { plan: PLAN.STD, status: 'PAID', startDaysAgo: 35, endInDays: -5 }, churn: 0.74 },
  { n: 18, key: 'rubina', name: 'Rubina Yasmin', branch: B.U, card: 'TST-RFID-1008', sub: { plan: PLAN.STD, status: 'CANCELLED', paid: 0 } },
  { n: 19, key: 'selim', name: 'Selim Reza', branch: B.G, status: 'SUSPENDED', card: 'TST-RFID-1009', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 20, key: 'moushumi', name: 'Moushumi Haque', branch: B.D, card: 'TST-RFID-1010' },
  { n: 21, key: 'kamal', name: 'Kamal Uddin', branch: B.G, card: 'TST-RFID-1011', sub: { plan: PLAN.OFFPEAK, status: 'PAID' } },
  { n: 22, key: 'sharmin', name: 'Sharmin Nahar', branch: B.U, card: 'TST-RFID-1012', sub: { plan: PLAN.STD, status: 'PAID' } },

  // ---- Members: PT credits ----
  { n: 23, key: 'tanvir', name: 'Tanvir Ahmed', branch: B.G, card: 'TST-RFID-1013', sub: { plan: PLAN.PT10, status: 'PAID', credits: 3 } },
  { n: 24, key: 'farzana', name: 'Farzana Yasmin', branch: B.G, card: 'TST-RFID-1014', sub: { plan: PLAN.PT10, status: 'PAID', credits: 0 } },

  // ---- Family: primary payer + 4 dependents (the cap) ----
  { n: 25, key: 'karim', name: 'Abdul Karim', branch: B.G, card: 'TST-RFID-1015', sub: { plan: PLAN.VIP, status: 'PAID' } },
  { n: 26, key: 'ayesha', name: 'Ayesha Karim', branch: B.G, card: 'TST-RFID-1016', payer: 25, sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 27, key: 'imran.k', name: 'Imran Karim', branch: B.G, card: 'TST-RFID-1017', payer: 25, sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 28, key: 'nabila', name: 'Nabila Karim', branch: B.G, card: 'TST-RFID-1018', payer: 25, sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 29, key: 'rafi', name: 'Rafi Karim', branch: B.G, card: 'TST-RFID-1019', payer: 25 },

  // ---- Members: cards, accounts, misc ----
  { n: 30, key: 'shahana', name: 'Shahana Parvin', branch: B.G, card: 'TST-RFID-1020', cardStatus: 'LOST', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 31, key: 'delwar', name: 'Delwar Hossain', branch: B.G, status: 'INACTIVE', card: 'TST-RFID-1022', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 32, key: 'lipi', name: 'Lipi Chowdhury', branch: B.G, card: 'TST-RFID-1032', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 33, key: 'nusrat.f', name: 'Nusrat Faria', branch: B.G, card: 'TST-RFID-1023', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 34, key: 'sabbir', name: 'Sabbir Hossain', branch: B.G, card: 'TST-RFID-1024', sub: { plan: PLAN.STD, status: 'OVERDUE', paid: 0 } },
  { n: 35, key: 'mithila', name: 'Mithila Rahman', branch: B.G, card: 'TST-RFID-1025', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 36, key: 'rakibul', name: 'Rakibul Hasan', branch: B.G, card: 'TST-RFID-1026', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 37, key: 'tasnuva', name: 'Tasnuva Jahan', branch: B.G, card: 'TST-RFID-1027', sub: { plan: PLAN.STD, status: 'PAID', startDaysAgo: 40, endInDays: -10 } },
  { n: 38, key: 'rafiqul', name: 'মো. রফিকুল ইসলাম', branch: B.G, card: 'TST-RFID-1028', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 39, key: 'pritom', name: 'Pritom Das', branch: B.D, card: 'TST-RFID-1029', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 40, key: 'sanjida', name: 'Sanjida Islam', branch: B.U, card: 'TST-RFID-1030', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 41, key: 'mizan', name: 'Mizanur Rahman', branch: B.G, card: 'TST-RFID-1031', sub: { plan: PLAN.STD, status: 'PAID' } },
  { n: 42, key: 'rumana', name: 'Rumana Afroz', branch: B.G, card: 'TST-RFID-1033', sub: { plan: PLAN.STD, status: 'PAID' } },
];
export const personaId = (key: string) => {
  const p = PERSONAS.find((x) => x.key === key);
  if (!p) throw new Error(`Unknown persona ${key}`);
  return id(p.n);
};
export const subId = (key: string) => personaId(key).replace(/\d{12}$/, (d) => String(Number(d) + 800).padStart(12, '0'));
export const BRANCHES = B;
export const PLANS = PLAN;

export const SESSIONS = {
  fullHiit: id(101), // G group, cap 2, full (tahmina+nasrin), rakibul waitlisted #1
  offPeak: id(102), // G group 13:30 Dhaka, open
  ptJahid1: id(103), // G PT, for tanvir (3 credits)
  ptJahid2: id(104), // G PT, for farzana (0 credits)
  yogaUttara: id(105), // U group, trainer.uttara
  powerDhanmondi: id(106), // D group, Imran
  pastClass: id(107), // G group yesterday: tahmina CONFIRMED, mahbub CANCELLED
  capA: id(108), // mizan's 3 upcoming group bookings
  capB: id(109),
  capC: id(110),
  capD: id(111), // mizan's 4th attempt
  toCancel: id(112), // Jahid G group with tanvir CONFIRMED (credit refund test)
  cancelled: id(113), // already cancelled
};
export const BOOKINGS = {
  tahminaFull: id(201),
  nasrinFull: id(202),
  rakibulWait: id(203),
  tahminaPast: id(204),
  mahbubPastCancelled: id(205),
  tanvirToCancel: id(206),
};
export const CAMPAIGNS = {
  boishakh: id(301), // TSTBOISHAKH 10% all branches
  victory: id(302), // TSTVICTORY 500 BDT, max 1
  ekushey: id(303), // TSTEKUSHEY 15%, max 5
  eidOld: id(304), // TSTEIDOLD expired
  uttaraOnly: id(305), // TSTUTTARA 300 BDT, Uttara only
  paused: id(306), // TSTPAUSED inactive
};
export const LOCKERS = { g1: id(401), g2Taken: id(402), g3: id(403), u1: id(404) };
export const EQUIPMENT = { rowerG: id(501), legPressD: id(502), cableU: id(503) };
export const TICKETS = { legPressOpen: id(601) };
export const NOTIFS = { tahmina1: id(701), tahmina2: id(702), ariful1: id(703) };

async function wipe(tx: Prisma.TransactionClient) {
  const mine = { startsWith: PREFIX.slice(0, 9) }; // '7e570000-'
  const runUsers = await tx.user.findMany({
    where: { OR: [{ phone: { startsWith: TEST_PHONE_PREFIX } }, { email: { endsWith: TEST_EMAIL_DOMAIN } }, { id: mine }] },
    select: { id: true },
  });
  const userIds = runUsers.map((u) => u.id);
  await tx.auditLog.deleteMany({ where: { OR: [{ actorId: { in: userIds } }, { entityId: { in: userIds } }, { id: mine }] } });
  // Sessions restrict trainer deletion; remove fixture sessions and any the test run created.
  await tx.session.deleteMany({ where: { OR: [{ id: mine }, { trainerId: { in: userIds } }, { title: { startsWith: '[TEST]' } }] } });
  await tx.smartLocker.deleteMany({ where: { id: mine } });
  await tx.equipmentAsset.deleteMany({ where: { OR: [{ id: mine }, { qrCodeToken: { startsWith: 'TST-' } }] } });
  await tx.campaign.deleteMany({ where: { OR: [{ id: mine }, { promoCode: { startsWith: 'TST' } }] } });
  await tx.attendanceLog.deleteMany({ where: { userId: { in: userIds } } });
  await tx.user.updateMany({ where: { primaryPayerId: { in: userIds } }, data: { primaryPayerId: null } });
  await tx.user.deleteMany({ where: { id: { in: userIds } } }); // cascades cards, subs, transactions, bookings, notifications
}

async function main() {
  const passwordHash = await bcrypt.hash('Vintage@2026', 10);

  await prisma.$transaction(
    async (tx) => {
      // Same super-admin RLS context the base seed uses, so this also works on a non-superuser role.
      await tx.$executeRaw`SELECT set_config('app.current_user_id', '30000000-0000-4000-8000-000000000001', true)`;
      await tx.$executeRaw`SELECT set_config('app.current_role', 'SUPER_ADMIN', true)`;

      const plans = await tx.membershipPlan.count({ where: { id: { in: Object.values(PLAN) } } });
      if (plans !== 4) throw new Error('Base plans missing. Run `npx prisma db seed` first.');

      await wipe(tx);
      // Earlier test runs toggle these; put the branches back to a known state.
      await tx.branch.updateMany({ data: { edgeNodeOnline: true, lastEdgeHeartbeat: new Date() } });

      // Payers first so dependents can point at them.
      const ordered = [...PERSONAS].sort((a, b) => Number(!!a.payer) - Number(!!b.payer));
      for (const p of ordered) {
        const userId = id(p.n);
        await tx.user.create({
          data: {
            id: userId,
            homeBranchId: p.branch,
            role: p.role ?? 'MEMBER',
            status: p.status ?? 'ACTIVE',
            fullName: p.name,
            email: `${p.key}${TEST_EMAIL_DOMAIN}`,
            phone: `${TEST_PHONE_PREFIX}001${String(p.n).padStart(2, '0')}`,
            passwordHash,
            primaryPayerId: p.payer ? id(p.payer) : null,
            parqWaiverSignedAt: p.role ? null : at(-30 * DAY),
            emergencyContact: p.role ? null : 'মা (Mother): +8801711000000',
            churnRiskScore: p.churn ?? 0.1,
            loyaltyPoints: p.n * 10,
            ...(p.extra as object),
          },
        });
        if (p.card) {
          await tx.accessCard.create({
            data: { id: id(1000 + p.n), cardUid: p.card, userId, status: p.cardStatus ?? 'ACTIVE', revokedAt: p.cardStatus ? at(-3 * DAY) : null },
          });
        }
        if (p.card && p.cardStatus) {
          // A lost card's owner still has a working replacement.
          await tx.accessCard.create({ data: { id: id(1100 + p.n), cardUid: p.card.replace(/\d+$/, (d) => String(Number(d) + 1)), userId } });
        }
        if (p.sub) {
          const s = p.sub;
          const total = PRICE[s.plan];
          const paid = s.paid ?? (s.status === 'PAID' || s.status === 'FROZEN' ? total : 0);
          const start = at(-(s.startDaysAgo ?? 5) * DAY);
          const end = s.endInDays !== undefined ? at(s.endInDays * DAY) : new Date(start.getTime() + 30 * DAY);
          await tx.subscription.create({
            data: {
              id: id(800 + p.n),
              userId,
              planId: s.plan,
              startDate: start,
              endDate: end,
              nextBillingDate: end,
              paymentStatus: s.status,
              totalAmountBdt: total,
              paidAmountBdt: paid,
              dueAmountBdt: s.status === 'CANCELLED' ? 0 : total - paid,
              remainingCredits: s.credits ?? 0,
              ...(s.status === 'FROZEN' ? { frozenFrom: at(-2 * DAY), frozenUntil: at(12 * DAY) } : {}),
            },
          });
          if (paid > 0) {
            await tx.transaction.create({
              data: {
                id: id(900 + p.n),
                invoiceNumber: `TST-INV-${p.n}`,
                userId,
                type: s.plan === PLAN.PT10 ? 'PT_PACKAGE' : 'MEMBERSHIP',
                paymentMethod: p.n % 3 === 0 ? 'MOCK_NAGAD' : p.n % 2 === 0 ? 'CASH' : 'MOCK_BKASH',
                amountBdt: paid,
                gatewayRef: `TST-GW-${p.n}`,
                status: 'CLEARED',
                createdAt: start,
              },
            });
          }
        }
      }

      const u = (key: string) => id(PERSONAS.find((p) => p.key === key)!.n);
      const session = (sid: string, title: string, branchId: string, trainerId: string, type: string, start: Date, minutes: number, maxCapacity: number, zoneName: string, extra: Partial<Prisma.SessionCreateInput> = {}) =>
        tx.session.create({
          data: { id: sid, title, branchId, trainerId, type, startTime: start, endTime: new Date(start.getTime() + minutes * 60_000), maxCapacity, zoneName, ...(extra as object) },
        });
      const jahid = u('trainer.jahid');
      await session(SESSIONS.fullHiit, 'সকালের HIIT (Morning HIIT)', B.G, TRAINER_ARIF, 'GROUP_CLASS', dhaka(1, 7), 45, 2, 'HIIT Studio');
      await session(SESSIONS.offPeak, 'Off-Peak Iron Hour (দুপুরের সেশন)', B.G, TRAINER_ARIF, 'GROUP_CLASS', dhaka(1, 13, 30), 60, 10, 'Free Weights', { isOffPeakDeal: true, offPeakPriceBdt: 375 });
      await session(SESSIONS.ptJahid1, 'PT: Squat Technique', B.G, jahid, 'PERSONAL_TRAINING', dhaka(2, 18), 60, 1, 'PT Bay 1');
      await session(SESSIONS.ptJahid2, 'PT: Deadlift Basics', B.G, jahid, 'PERSONAL_TRAINING', dhaka(3, 18), 60, 1, 'PT Bay 1');
      await session(SESSIONS.yogaUttara, 'যোগব্যায়াম (Yoga Flow)', B.U, u('trainer.uttara'), 'GROUP_CLASS', dhaka(1, 8), 60, 15, 'Studio B');
      await session(SESSIONS.powerDhanmondi, 'Powerlifting Clinic', B.D, TRAINER_IMRAN, 'GROUP_CLASS', dhaka(2, 19), 90, 8, 'Platform Zone');
      await session(SESSIONS.pastClass, 'Evening Circuit (গতকাল)', B.G, TRAINER_ARIF, 'GROUP_CLASS', dhaka(-1, 19), 45, 12, 'HIIT Studio');
      await session(SESSIONS.capA, 'Kettlebell Basics', B.G, jahid, 'GROUP_CLASS', dhaka(4, 7), 45, 12, 'Studio A');
      await session(SESSIONS.capB, 'Core & Mobility', B.G, jahid, 'GROUP_CLASS', dhaka(5, 7), 45, 12, 'Studio A');
      await session(SESSIONS.capC, 'Strongman Saturday', B.G, jahid, 'GROUP_CLASS', dhaka(6, 7), 45, 12, 'Studio A');
      await session(SESSIONS.capD, 'Boxing Conditioning', B.G, jahid, 'GROUP_CLASS', dhaka(7, 7), 45, 12, 'Studio A');
      await session(SESSIONS.toCancel, 'Sunday Spin (বাতিল হবে)', B.G, jahid, 'GROUP_CLASS', dhaka(8, 7), 45, 12, 'Studio A');
      await session(SESSIONS.cancelled, 'Cancelled Zumba', B.G, jahid, 'GROUP_CLASS', dhaka(9, 7), 45, 12, 'Studio A', { isCancelled: true, cancelReason: 'Coach on leave' });

      const book = (bid: string | undefined, sessionId: string, userId: string, status = 'CONFIRMED', waitlistOrder: number | null = null) =>
        tx.booking.create({ data: { ...(bid ? { id: bid } : {}), sessionId, userId, status, waitlistOrder } });
      await book(BOOKINGS.tahminaFull, SESSIONS.fullHiit, u('tahmina'));
      await book(BOOKINGS.nasrinFull, SESSIONS.fullHiit, u('nasrin'));
      await book(BOOKINGS.rakibulWait, SESSIONS.fullHiit, u('rakibul'), 'WAITLISTED', 1);
      await book(BOOKINGS.tahminaPast, SESSIONS.pastClass, u('tahmina'));
      await book(BOOKINGS.mahbubPastCancelled, SESSIONS.pastClass, u('mahbub'), 'CANCELLED');
      await book(BOOKINGS.tanvirToCancel, SESSIONS.toCancel, u('tanvir'));
      for (const s of [SESSIONS.capA, SESSIONS.capB, SESSIONS.capC]) await book(undefined, s, u('mizan'));

      const campaign = (cid: string, name: string, promoCode: string, discountType: string, discountValue: number, startDays: number, endDays: number, extra: Partial<Prisma.CampaignCreateInput> & { branchId?: string } = {}) =>
        tx.campaign.create({ data: { id: cid, name, promoCode, discountType, discountValue, startDate: at(startDays * DAY), endDate: at(endDays * DAY), ...(extra as object) } });
      await campaign(CAMPAIGNS.boishakh, 'পহেলা বৈশাখ অফার (Boishakh 10%)', 'TSTBOISHAKH', 'PERCENTAGE', 10, -5, 30);
      await campaign(CAMPAIGNS.victory, 'বিজয় দিবস ৳৫০০ ছাড় (Victory Day)', 'TSTVICTORY', 'FIXED_BDT', 500, -1, 20, { maxRedemptions: 1 });
      await campaign(CAMPAIGNS.ekushey, 'একুশে ফেব্রুয়ারি (Ekushey 15%)', 'TSTEKUSHEY', 'PERCENTAGE', 15, -1, 20, { maxRedemptions: 5 });
      await campaign(CAMPAIGNS.eidOld, 'Eid-ul-Adha 2025', 'TSTEIDOLD', 'PERCENTAGE', 20, -400, -300);
      await campaign(CAMPAIGNS.uttaraOnly, 'Uttara Launch ৳300', 'TSTUTTARA', 'FIXED_BDT', 300, -1, 20, { branchId: B.U });
      await campaign(CAMPAIGNS.paused, 'Paused Ramadan Offer', 'TSTPAUSED', 'PERCENTAGE', 25, -1, 20, { isActive: false });

      await tx.smartLocker.createMany({
        data: [
          { id: LOCKERS.g1, branchId: B.G, lockerNumber: 'T-01', hardwareRelayId: 'RELAY-TST-01' },
          { id: LOCKERS.g2Taken, branchId: B.G, lockerNumber: 'T-02', hardwareRelayId: 'RELAY-TST-02', assignedUserId: u('mithila'), claimedAt: at(-30 * 60_000) },
          { id: LOCKERS.g3, branchId: B.G, lockerNumber: 'T-03', hardwareRelayId: 'RELAY-TST-03' },
          { id: LOCKERS.u1, branchId: B.U, lockerNumber: 'T-U1', hardwareRelayId: 'RELAY-TST-U1' },
        ],
      });

      await tx.equipmentAsset.createMany({
        data: [
          { id: EQUIPMENT.rowerG, branchId: B.G, qrCodeToken: 'TST-EQ-G-ROW01', name: 'Rowing Machine (রোয়িং মেশিন)', zoneName: 'Cardio Deck' },
          { id: EQUIPMENT.legPressD, branchId: B.D, qrCodeToken: 'TST-EQ-D-LEG01', name: 'Leg Press 45°', zoneName: 'Platform Zone', status: 'OUT_OF_ORDER' },
          { id: EQUIPMENT.cableU, branchId: B.U, qrCodeToken: 'TST-EQ-U-CAB01', name: 'Cable Crossover', zoneName: 'Studio B' },
        ],
      });
      await tx.equipmentTicket.create({
        data: { id: TICKETS.legPressOpen, equipmentId: EQUIPMENT.legPressD, reportedById: u('pritom'), description: 'সিটের লক ভাঙা (seat lock broken)' },
      });

      await tx.notificationLog.createMany({
        data: [
          { id: NOTIFS.tahmina1, userId: u('tahmina'), channel: 'IN_APP', triggerType: 'EXPIRY_REMINDER', subject: 'মেম্বারশিপ রিমাইন্ডার', payload: 'আপনার মেম্বারশিপ ৭ দিনের মধ্যে শেষ হবে। (Your membership ends in 7 days.)' },
          { id: NOTIFS.tahmina2, userId: u('tahmina'), channel: 'IN_APP', triggerType: 'PAYMENT_RECEIPT', subject: 'Payment received', payload: 'Received 3500 BDT via bKash.' },
          { id: NOTIFS.ariful1, userId: u('ariful'), channel: 'IN_APP', triggerType: 'CHURN_NUDGE', subject: 'আমরা আপনাকে মিস করছি', payload: 'Come back for an off-peak class this week.' },
        ],
      });

      // Gate history: mithila is inside (anti-passback), sabbir already used this month's 2 overrides.
      await tx.attendanceLog.createMany({
        data: [
          { userId: u('mithila'), branchId: B.G, cardUidScanned: 'TST-RFID-1025', scannedAt: at(-5 * 60_000), entryStatus: 'ALLOWED' },
          { userId: u('sabbir'), branchId: B.G, scannedAt: at(-60 * 60_000), entryStatus: 'MANUAL_OVERRIDE', overrideById: '30000000-0000-4000-8000-000000000002', overrideReason: 'Promised to pay tomorrow', overrideNotes: 'কাল টাকা দেবে বলেছে (will pay tomorrow)' },
          { userId: u('sabbir'), branchId: B.G, scannedAt: at(-120 * 60_000), entryStatus: 'MANUAL_OVERRIDE', overrideById: '30000000-0000-4000-8000-000000000002', overrideReason: 'Card reader glitch', overrideNotes: 'Reader did not respond twice' },
          { userId: u('tahmina'), branchId: B.G, cardUidScanned: 'TST-RFID-1001', scannedAt: at(-DAY), entryStatus: 'ALLOWED' },
          { userId: u('mahbub'), branchId: B.G, cardUidScanned: 'TST-RFID-1003', scannedAt: at(-2 * DAY), entryStatus: 'DENIED_UNPAID' },
        ],
      });
    },
    { timeout: 120_000, maxWait: 20_000 },
  );

  console.log(`Test fixtures ready: ${PERSONAS.length} personas, ${Object.keys(SESSIONS).length} sessions, ${Object.keys(CAMPAIGNS).length} campaigns. Password for all: Vintage@2026`);
}

// Only seed when run directly, so the API test runner can import the fixture ids.
if (require.main === module) {
  main()
    .catch((e) => {
      console.error(e);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}
