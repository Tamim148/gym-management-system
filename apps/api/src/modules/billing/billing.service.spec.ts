import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { CheckoutRequestSchema, PaymentMethod, RequestAuthContext, UserRole } from '@vintage/shared';
import { BillingService } from './billing.service';

// The fake database has no users, so NotFound means the sale got past the payment guard.
const tx = { $executeRaw: jest.fn(), $executeRawUnsafe: jest.fn(), user: { findUnique: async () => null } };
const prisma = { ...tx, $transaction: (fn: (t: typeof tx) => unknown) => fn(tx) };
const service = new BillingService(prisma as never, {} as never, {} as never);

const checkout = (role: UserRole, paymentMethod: PaymentMethod, simulateMode?: string) =>
  service.checkout(
    { userId: 'u1', branchId: 'b1', role } as RequestAuthContext,
    CheckoutRequestSchema.parse({ planId: '7e570000-0000-4000-8000-999999999999', paymentMethod, simulateMode }),
  );

describe('checkout without a real payment gateway', () => {
  const original = process.env.ENABLE_DEV_SIMULATOR;
  afterEach(() => {
    if (original === undefined) delete process.env.ENABLE_DEV_SIMULATOR;
    else process.env.ENABLE_DEV_SIMULATOR = original;
  });

  it.each([
    [UserRole.MEMBER, PaymentMethod.MOCK_BKASH, undefined],
    [UserRole.MEMBER, PaymentMethod.CASH, undefined],
    [UserRole.TRAINER, PaymentMethod.CASH, undefined],
    [UserRole.FRONT_DESK, PaymentMethod.MOCK_CARD, undefined],
    [UserRole.FRONT_DESK, PaymentMethod.CASH, 'BROWSER_DROP'],
  ])('refuses %s paying by %s (%s) when the simulator is off or unset', async (role, method, mode) => {
    process.env.ENABLE_DEV_SIMULATOR = 'false';
    await expect(checkout(role, method, mode)).rejects.toThrow(ForbiddenException);
    delete process.env.ENABLE_DEV_SIMULATOR;
    await expect(checkout(role, method, mode)).rejects.toThrow(ForbiddenException);
  });

  it.each([
    [UserRole.FRONT_DESK, PaymentMethod.CASH],
    [UserRole.BRANCH_MANAGER, PaymentMethod.POS_TERMINAL],
    [UserRole.SUPER_ADMIN, PaymentMethod.CASH],
  ])('lets %s record a %s sale when the simulator is off', async (role, method) => {
    process.env.ENABLE_DEV_SIMULATOR = 'false';
    await expect(checkout(role, method)).rejects.toThrow(NotFoundException);
  });

  it('keeps mock payments working when the simulator is on', async () => {
    process.env.ENABLE_DEV_SIMULATOR = 'true';
    await expect(checkout(UserRole.MEMBER, PaymentMethod.MOCK_BKASH)).rejects.toThrow(NotFoundException);
  });
});
