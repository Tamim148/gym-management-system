'use client';

import { useState } from 'react';
import type { ToastState } from '@/components/ui/ToastBanner';
import { errorMessage } from './api';

export type Notify = (toast: ToastState) => void;

/**
 * Runs one async mutation with a pending flag and a success/error toast.
 * Resolves to the work's result, or null when it failed (the error toast is already shown).
 */
export function useAction(notify: Notify) {
  const [pending, setPending] = useState(false);

  async function run<T>(
    work: () => Promise<T>,
    success: string | ((result: T) => string),
    failure: string,
  ): Promise<T | null> {
    setPending(true);
    try {
      const result = await work();
      notify({ type: 'success', message: typeof success === 'function' ? success(result) : success });
      return result;
    } catch (err) {
      notify({ type: 'error', message: errorMessage(err, failure) });
      return null;
    } finally {
      setPending(false);
    }
  }

  return { pending, run };
}
