'use client';

import { Send } from 'lucide-react';
import type { ChurnRadarItem } from '@vintage/shared';
import { apiPost } from '@/lib/api';
import { useAction, type Notify } from '@/lib/use-action';
import { Button } from '@/components/ui/Button';

export function ChurnRadar({ items, notify }: { items: ChurnRadarItem[]; notify: Notify }) {
  const { pending, run } = useAction(notify);

  const nudge = (item: ChurnRadarItem) =>
    run(
      () => apiPost(`/api/admin/churn-radar/${item.userId}/nudge`, {}),
      `Check-in message queued for ${item.fullName} (see /dev-inbox).`,
      'Failed to send churn nudge.',
    );

  return (
    <section id="churn" className="va-card scroll-mt-32 p-5">
      <div className="mb-4 border-b border-steel pb-3">
        <h2 className="font-display text-2xl font-bold uppercase">Churn radar</h2>
        <p className="text-xs text-chrome">Members most likely to leave. One click sends an AI-drafted check-in via Web Push, Telegram or the dev inbox.</p>
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-chrome">No high-risk members today.</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.userId} className="flex flex-col justify-between rounded-xl border border-steel bg-obsidian p-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-bold uppercase">{item.fullName}</span>
                  <span className="rounded-full bg-access-denied/15 px-2.5 py-0.5 text-xs font-extrabold text-access-denied tabular-nums">
                    Risk {Math.round(item.churnRiskScore * 100)}%
                  </span>
                </div>
                <p className="mt-1 text-xs text-chrome">
                  {item.branchName} · {item.phone} · {item.paymentStatus}
                </p>
              </div>
              <Button variant="secondary" disabled={pending} onClick={() => void nudge(item)} className="mt-4 w-full text-xs">
                <Send className="h-4 w-4" aria-hidden="true" />
                Send check-in
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
