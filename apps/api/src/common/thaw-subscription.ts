import { PrismaClient, Subscription } from '@prisma/client';
import { PaymentStatus, UserStatus } from '@vintage/shared';

/**
 * Ends a freeze (BUG-23). The freeze pushed endDate out by its full length, so an early
 * end takes the unused days back off. Freeze does not record the prior status, so it is
 * rebuilt from the dues: anything still owed means PARTIAL (the grace cron then decides OVERDUE).
 */
export async function thawSubscription(
  tx: PrismaClient,
  sub: Pick<Subscription, 'id' | 'userId' | 'dueAmountBdt' | 'endDate' | 'frozenUntil'>,
  now: Date,
) {
  const unusedMs =
    sub.frozenUntil && sub.frozenUntil > now ? sub.frozenUntil.getTime() - now.getTime() : 0;

  const updated = await tx.subscription.update({
    where: { id: sub.id },
    data: {
      paymentStatus: sub.dueAmountBdt > 0 ? PaymentStatus.PARTIAL : PaymentStatus.PAID,
      endDate: new Date(sub.endDate.getTime() - unusedMs),
      ...(unusedMs > 0 ? { frozenUntil: now } : {}),
      syncVersion: { increment: 1 },
    },
  });

  await tx.user.updateMany({
    where: { id: sub.userId, status: UserStatus.FROZEN },
    data: { status: UserStatus.ACTIVE },
  });

  return updated;
}
