import { ForbiddenException } from '@nestjs/common';
import { RequestAuthContext, UserRole } from '@vintage/shared';
import { assertSameBranch, resolveBranchFilter } from './branch-scope';

const A = 'branch-a';
const B = 'branch-b';
const admin: RequestAuthContext = { userId: 'u0', role: UserRole.SUPER_ADMIN, branchId: A };
const desk: RequestAuthContext = { userId: 'u1', role: UserRole.FRONT_DESK, branchId: A };

describe('branch-scope', () => {
  it('assertSameBranch lets super admin and same-branch staff through', () => {
    expect(() => assertSameBranch(admin, B, 'x')).not.toThrow();
    expect(() => assertSameBranch(desk, A, 'x')).not.toThrow();
  });

  it('assertSameBranch refuses cross-branch staff with the given message', () => {
    expect(() => assertSameBranch(desk, B, 'nope')).toThrow(new ForbiddenException('nope'));
  });

  it('resolveBranchFilter: super admin gets what they asked for, or all branches', () => {
    expect(resolveBranchFilter(admin, B, 'x')).toBe(B);
    expect(resolveBranchFilter(admin, undefined, 'x')).toBeUndefined();
    expect(resolveBranchFilter(admin, '', 'x')).toBeUndefined();
  });

  it('resolveBranchFilter: staff are pinned to their own branch', () => {
    expect(resolveBranchFilter(desk, undefined, 'x')).toBe(A);
    expect(resolveBranchFilter(desk, A, 'x')).toBe(A);
    expect(() => resolveBranchFilter(desk, B, 'x')).toThrow(ForbiddenException);
  });
});
