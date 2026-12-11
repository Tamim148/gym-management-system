'use client';

import { Flag, Shield } from 'lucide-react';
import type { UpdateFeatureFlagDto } from '@vintage/shared';
import { apiPatch, errorMessage } from '@/lib/api';
import type { AuditLogItem, FeatureFlagItem } from '@/lib/types';
import type { Notify } from '@/lib/use-action';

export function SecurityPanel({
  flags,
  setFlags,
  auditLogs,
  notify,
}: {
  flags: FeatureFlagItem[];
  setFlags: (update: (prev: FeatureFlagItem[]) => FeatureFlagItem[]) => void;
  auditLogs: AuditLogItem[];
  notify: Notify;
}) {
  const toggle = async (flag: FeatureFlagItem) => {
    try {
      const payload: UpdateFeatureFlagDto = { isEnabled: !flag.isEnabled };
      await apiPatch(`/api/admin/feature-flags/${encodeURIComponent(flag.key)}`, payload);
      setFlags((prev) => prev.map((f) => (f.key === flag.key ? { ...f, isEnabled: !f.isEnabled } : f)));
      notify({ type: 'info', message: `Flag "${flag.key}" ${flag.isEnabled ? 'disabled' : 'enabled'}.` });
    } catch (err) {
      notify({ type: 'error', message: errorMessage(err, 'Unable to toggle feature flag.') });
    }
  };

  return (
    <section id="security" className="grid scroll-mt-32 gap-5 lg:grid-cols-12">
      <div className="va-card min-w-0 p-5 lg:col-span-5">
        <h2 className="mb-4 flex items-center gap-2.5 border-b border-steel pb-3 font-display text-2xl font-bold uppercase">
          <Flag className="h-5 w-5 text-crimson" aria-hidden="true" />
          Feature flags
        </h2>
        <ul className="space-y-3">
          {flags.map((flag) => (
            <li key={flag.key} className="flex items-center justify-between gap-3 rounded-xl border border-steel bg-obsidian p-3.5">
              <div>
                <p className="font-mono text-xs font-bold">{flag.key}</p>
                <p className="text-xs text-chrome">{flag.description}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={flag.isEnabled}
                aria-label={flag.key}
                onClick={() => void toggle(flag)}
                className={`min-h-10 min-w-20 rounded-xl px-3 text-xs font-bold uppercase transition-colors ${
                  flag.isEnabled ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-steel text-chrome hover:text-chalk'
                }`}
              >
                {flag.isEnabled ? 'On' : 'Off'}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="va-card min-w-0 p-5 lg:col-span-7">
        <h2 className="mb-4 flex items-center gap-2.5 border-b border-steel pb-3 font-display text-2xl font-bold uppercase">
          <Shield className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          Audit log
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-steel text-chrome">
                <th className="py-2 pr-3 font-semibold">Action</th>
                <th className="py-2 pr-3 font-semibold">By</th>
                <th className="py-2 pr-3 font-semibold">Target</th>
                <th className="py-2 font-semibold">When</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel">
              {auditLogs.slice(0, 12).map((log) => (
                <tr key={log.id}>
                  {/* Crimson only for security detections; routine actions stay neutral so alarms stand out. */}
                  <td className={`py-2.5 pr-3 font-mono font-bold ${log.action.endsWith('_DETECTED') ? 'text-crimson' : 'text-chalk'}`}>{log.action}</td>
                  <td className="py-2.5 pr-3">{log.actorName ?? log.actorRole ?? 'System'}</td>
                  <td className="py-2.5 pr-3 font-mono text-chrome">{log.targetType ?? '–'}</td>
                  <td className="py-2.5 text-chrome tabular-nums">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {auditLogs.length === 0 ? <p className="py-6 text-center text-xs text-chrome">No audit entries yet.</p> : null}
        </div>
      </div>
    </section>
  );
}
