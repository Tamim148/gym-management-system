import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  BranchCoachSummary,
  RequestAuthContext,
  UserRole,
  UserStatus,
} from '@vintage/shared';
import { withSystemRls } from '../../common/rls-utils';
import { assertSameBranch } from '../../common/branch-scope';
import { PrismaService } from '../../prisma/prisma.service';

const BUSY_HOURS_WEEKS = 8;
const BUSY_HOURS_MIN_VISIT_HOURS = 300;

const STAFFED_HOURS = '06:00 AM – 11:00 PM (24/7 Member RFID)';

interface ActiveTrainerRow {
  id: string;
  fullName: string;
  homeBranchId: string;
  specializationsCsv: string | null;
  certifications: string | null;
}

@Injectable()
export class BranchesService {
  constructor(private readonly prisma: PrismaService) {}

  private async fetchActiveTrainers(): Promise<ActiveTrainerRow[]> {
    if (typeof this.prisma.user?.findMany !== 'function') {
      return [];
    }

    const query = (client: PrismaService) =>
      client.user.findMany({
        where: {
          role: UserRole.TRAINER,
          status: UserStatus.ACTIVE,
        },
        select: {
          id: true,
          fullName: true,
          homeBranchId: true,
          specializationsCsv: true,
          certifications: true,
        },
        orderBy: { fullName: 'asc' },
      });

    const rows =
      typeof this.prisma.$transaction === 'function'
        ? await withSystemRls(this.prisma, (tx) => query(tx as PrismaService))
        : await query(this.prisma);

    return Array.isArray(rows) ? rows : [];
  }

  async listBranches() {
    const [branches, trainers] = await Promise.all([
      this.prisma.branch.findMany({
        orderBy: { code: 'asc' },
        select: {
          id: true,
          name: true,
          code: true,
          address: true,
          timezone: true,
          maxOccupancy: true,
          currentOccupancy: true,
          edgeNodeOnline: true,
          lastEdgeHeartbeat: true,
        },
      }),
      this.fetchActiveTrainers(),
    ]);

    const trainersByBranch = new Map<string, ActiveTrainerRow[]>();
    for (const trainer of trainers) {
      const list = trainersByBranch.get(trainer.homeBranchId) ?? [];
      list.push(trainer);
      trainersByBranch.set(trainer.homeBranchId, list);
    }

    return branches.map((branch) => {
      const branchTrainers = trainersByBranch.get(branch.id) ?? [];
      const coaches: BranchCoachSummary[] = branchTrainers.map((trainer) => ({
        id: trainer.id,
        fullName: trainer.fullName,
        specialty:
          trainer.specializationsCsv?.trim() ||
          trainer.certifications?.trim() ||
          'Strength & Conditioning',
        branchCode: branch.code,
      }));

      return {
        ...branch,
        staffedHours: STAFFED_HOURS,
        coaches,
      };
    });
  }

  /**
   * How full the floor gets by Dhaka weekday (0 = Sunday) and hour, as a percentage of the busiest hour in the last
   * 8 weeks. A visit counts in every hour it touches, for at most 90 minutes: without exit readers, checkedOutAt is
   * often the clean-up job closing the visit hours later.
   * Public, so it never exposes head counts, and returns no days until there is enough history to mean something.
   */
  async busyHours(branchId: string) {
    const rows = await withSystemRls(
      this.prisma,
      (tx) => tx.$queryRaw<{ dow: number; hour: number; visits: number }[]>`
        SELECT EXTRACT(DOW FROM t)::int AS dow, EXTRACT(HOUR FROM t)::int AS hour, COUNT(*)::int AS visits
        FROM "AttendanceLog",
          LATERAL generate_series(
            date_trunc('hour', "scannedAt" AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Dhaka'),
            LEAST("checkedOutAt", "scannedAt" + interval '90 minutes') AT TIME ZONE 'UTC' AT TIME ZONE 'Asia/Dhaka',
            interval '1 hour'
          ) AS t
        WHERE "branchId" = ${branchId}
          AND "entryStatus" IN ('ALLOWED', 'MANUAL_OVERRIDE')
          AND "scannedAt" >= ${new Date(Date.now() - BUSY_HOURS_WEEKS * 7 * 24 * 60 * 60 * 1000)}
        GROUP BY 1, 2`,
    );
    const total = rows.reduce((sum, r) => sum + r.visits, 0);
    if (total < BUSY_HOURS_MIN_VISIT_HOURS) return { weeks: BUSY_HOURS_WEEKS, days: null };

    const peak = Math.max(...rows.map((r) => r.visits));
    const days = Array.from({ length: 7 }, () => new Array<number>(24).fill(0));
    for (const r of rows) days[r.dow][r.hour] = Math.round((r.visits / peak) * 100);
    return { weeks: BUSY_HOURS_WEEKS, days };
  }

  async setEdgeStatus(
    branchId: string,
    edgeNodeOnline: boolean,
    actor: RequestAuthContext,
  ) {
    assertSameBranch(actor, branchId, 'Cross-branch edge control forbidden');

    const existing = await this.prisma.branch.findUnique({
      where: { id: branchId },
    });
    if (!existing) {
      throw new NotFoundException('Branch not found');
    }

    return this.prisma.branch.update({
      where: { id: branchId },
      data: {
        edgeNodeOnline,
        lastEdgeHeartbeat: new Date(),
      },
      select: {
        id: true,
        name: true,
        code: true,
        edgeNodeOnline: true,
        lastEdgeHeartbeat: true,
      },
    });
  }
}
