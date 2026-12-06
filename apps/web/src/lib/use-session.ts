'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AuthUserProfile, UserRole } from '@vintage/shared';
import { fetchMe } from './dal';

/**
 * Loads the signed-in user once. Not signed in -> /login; signed in with a role
 * outside `allowed` -> `wrongRoleRoute`. Returns null until the user is known.
 */
export function useRequireRole(
  allowed: readonly UserRole[],
  wrongRoleRoute = '/login',
): AuthUserProfile | null {
  const router = useRouter();
  const [user, setUser] = useState<AuthUserProfile | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchMe().then((me) => {
      if (cancelled) return;
      if (!me) router.replace('/login');
      else if (!allowed.includes(me.role)) router.replace(wrongRoleRoute);
      else setUser(me);
    });
    return () => {
      cancelled = true;
    };
    // `allowed` is a module-level constant at every call site.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, wrongRoleRoute]);

  return user;
}
