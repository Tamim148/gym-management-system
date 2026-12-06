import { ForbiddenException } from '@nestjs/common';
import { RequestAuthContext, UserRole } from '@vintage/shared';

export const isSuperAdmin = (actor: RequestAuthContext): boolean =>
  actor.role === UserRole.SUPER_ADMIN;

/** Throws unless the actor is a super admin or works at `branchId`. */
export function assertSameBranch(
  actor: RequestAuthContext,
  branchId: string,
  message: string,
): void {
  if (!isSuperAdmin(actor) && actor.branchId !== branchId) {
    throw new ForbiddenException(message);
  }
}

/**
 * Resolves an optional branch filter from a query string.
 * Super admins may pick any branch or none (all branches); everyone else is
 * pinned to their own branch and is refused if they ask for another one.
 */
export function resolveBranchFilter(
  actor: RequestAuthContext,
  requested: string | undefined,
  message: string,
): string | undefined {
  if (isSuperAdmin(actor)) {
    return requested || undefined;
  }
  if (requested && requested !== actor.branchId) {
    throw new ForbiddenException(message);
  }
  return actor.branchId;
}
