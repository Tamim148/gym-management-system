import { Prisma, PrismaClient } from '@prisma/client';
import { RequestAuthContext } from '@vintage/shared';

export const isPostgres = (): boolean =>
  process.env.DATABASE_URL?.startsWith('postgres') ?? false;

/** Sets transaction-local RLS variables; they reset when the transaction ends. */
export async function applyRlsConfig(
  tx: Prisma.TransactionClient,
  ctx: RequestAuthContext,
): Promise<void> {
  await tx.$executeRaw`SELECT set_config('app.current_user_id', ${ctx.userId}, true)`;
  await tx.$executeRaw`SELECT set_config('app.current_role', ${ctx.role}, true)`;
  await tx.$executeRaw`SELECT set_config('app.current_branch_id', ${ctx.branchId}, true)`;
}

/**
 * Executes database queries with transaction-local PostgreSQL RLS variables.
 * Safe for Neon pooled connections because SET LOCAL resets at transaction end.
 */
export async function withRlsContext<T>(
  prisma: PrismaClient,
  ctx: RequestAuthContext,
  work: (tx: PrismaClient) => Promise<T>,
): Promise<T> {
  if (!isPostgres()) {
    return work(prisma);
  }

  return prisma.$transaction(async (tx) => {
    await applyRlsConfig(tx, ctx);
    return work(tx as unknown as PrismaClient);
  });
}
