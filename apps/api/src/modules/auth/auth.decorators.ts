import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import { RequestAuthContext, UserRole } from '@vintage/shared';

/** One source for the access-token secret; refuses the public dev fallback in production. */
export function getJwtAccessSecret(): string {
  const secret = process.env.JWT_ACCESS_SECRET?.trim();
  if (process.env.NODE_ENV === 'production' && !secret) {
    throw new Error('JWT_ACCESS_SECRET must be set in production');
  }
  return secret || 'vintage-aesthetics-dev-access-secret-256bit';
}

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RequestAuthContext | undefined => {
    const request = ctx.switchToHttp().getRequest<{ user?: RequestAuthContext }>();
    return request.user;
  },
);
