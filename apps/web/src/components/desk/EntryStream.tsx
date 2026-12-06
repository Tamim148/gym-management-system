import { CheckCircle2, ChevronRight, Lock, Radio, ShieldAlert } from 'lucide-react';
import { EntryStatus } from '@vintage/shared';
import { formatBdt } from '@/lib/dal';
import type { AttendanceLogItem } from '@/lib/types';
import { EntryStatusBadge } from '@/components/ui/StatusBadge';
import { isDeniedStatus } from './desk-utils';

// Only the newest denial is loud; older ones keep the red border so the stream doesn't turn solid red.
const ROW = {
  denied: 'border-2 border-access-denied bg-access-denied/10 hover:bg-access-denied/15',
  deniedOlder: 'border border-access-denied/50 hover:bg-access-denied/5',
  override: 'border border-amber-500/50 bg-amber-500/10 hover:bg-amber-500/15',
  allowed: 'border border-emerald-500/30 bg-emerald-500/5 hover:bg-emerald-500/10',
};

const TILE = {
  denied: 'bg-access-denied text-white',
  deniedOlder: 'bg-access-denied/15 text-access-denied',
  override: 'bg-amber-500 text-zinc-950',
  allowed: 'bg-emerald-500/20 text-emerald-600',
};

/** Denied taps arrive already sorted to the top by the caller. */
export function EntryStream({
  logs,
  onInspect,
}: {
  logs: AttendanceLogItem[];
  onInspect: (userId: string) => void;
}) {
  const newestDeniedId = logs.find((l) => isDeniedStatus(l.entryStatus))?.id;
  return (
    <section className="va-card p-5 lg:col-span-8">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-steel pb-3">
        <div>
          <h2 className="font-display text-2xl font-bold uppercase">Live turnstile stream</h2>
          <p className="text-xs text-chrome">Denied taps stay pinned on top with a chime. Select a row to open the member.</p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600">
          <Radio className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
          Live
        </span>
      </div>

      {logs.length === 0 ? (
        <p className="rounded-xl border border-dashed border-steel p-8 text-center text-sm text-chrome">
          No gate taps for this branch yet. Tap a card in <strong>/simulator</strong> or pick a member above.
        </p>
      ) : (
        <ul className="space-y-3">
          {logs.map((log) => {
            const denied = isDeniedStatus(log.entryStatus);
            const newestDenied = log.id === newestDeniedId;
            const kind = denied
              ? 'denied'
              : log.entryStatus === EntryStatus.MANUAL_OVERRIDE
                ? 'override'
                : 'allowed';
            const look = denied && !newestDenied ? 'deniedOlder' : kind;
            const Icon = kind === 'denied' ? Lock : kind === 'override' ? ShieldAlert : CheckCircle2;
            return (
              <li key={log.id}>
                <button
                  type="button"
                  onClick={() => log.userId && onInspect(log.userId)}
                  className={`flex min-h-20 w-full items-center justify-between gap-4 rounded-xl p-4 text-left transition-[background-color,scale] duration-150 ease-out motion-safe:active:scale-[0.99] ${ROW[look]}`}
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <span className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${TILE[look]}`}>
                      <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                      {newestDenied ? (
                        <span aria-hidden="true" className="absolute -top-1 -right-1 flex h-3 w-3">
                          <span className="absolute inline-flex h-full w-full rounded-full bg-access-denied opacity-75 motion-safe:animate-ping" />
                          <span className="relative inline-flex h-3 w-3 rounded-full border border-white bg-access-denied" />
                        </span>
                      ) : null}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate font-display text-xl font-bold uppercase">
                          {log.memberName ?? 'Unknown member'}
                        </span>
                        <EntryStatusBadge status={log.entryStatus} />
                      </div>
                      <p className="mt-0.5 truncate text-xs text-chrome tabular-nums">
                        {log.reason || log.overrideReason || log.planName || 'Turnstile verification'}
                        {log.dueAmountBdt && log.dueAmountBdt > 0 ? ` · Balance due: ${formatBdt(log.dueAmountBdt)}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right tabular-nums">
                    <p className="text-xs font-semibold">
                      {new Date(log.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-chrome">
                      Inspect
                      <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
