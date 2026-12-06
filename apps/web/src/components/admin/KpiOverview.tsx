import { Activity, AlertTriangle, Flame, TrendingUp, Users, WifiOff } from 'lucide-react';
import type { AdminKpisResponse } from '@vintage/shared';
import { formatBdt } from '@/lib/dal';

export function KpiOverview({ kpis }: { kpis: AdminKpisResponse | null }) {
  const stats = [
    { label: 'Revenue this month', value: formatBdt(kpis?.totalRevenueMtdBdt ?? 0), icon: TrendingUp, tone: 'text-emerald-600' },
    { label: 'Active members', value: kpis?.activeMembers ?? 0, icon: Users, tone: 'text-chalk' },
    { label: 'Overdue members', value: kpis?.overdueMembers ?? 0, icon: AlertTriangle, tone: 'text-access-denied' },
    { label: "Today's footfall", value: kpis?.todayFootfall ?? 0, icon: Activity, tone: 'text-amber-600' },
    { label: 'High churn risk', value: kpis?.highChurnCount ?? 0, icon: Flame, tone: 'text-crimson' },
  ];

  return (
    <section id="overview" className="scroll-mt-32 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map(({ label, value, icon: Icon, tone }) => (
          <div key={label} className="va-card p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-chrome">{label}</span>
              <Icon className={`h-5 w-5 ${tone}`} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className={`mt-2 font-display text-3xl font-extrabold tabular-nums ${tone}`}>{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {(kpis?.branchBreakdown ?? []).map((b) => {
          const pct = b.maxOccupancy > 0 ? Math.min(100, Math.round((b.currentOccupancy / b.maxOccupancy) * 100)) : 0;
          return (
            <div key={b.branchId} className="va-card p-5">
              <div className="flex items-center justify-between">
                <span className="rounded bg-oxblood px-2.5 py-1 text-xs font-bold text-white">{b.branchCode}</span>
                <span className={`inline-flex items-center gap-1.5 text-xs font-bold ${b.edgeNodeOnline ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {b.edgeNodeOnline ? <Activity className="h-3.5 w-3.5" aria-hidden="true" /> : <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />}
                  {b.edgeNodeOnline ? 'Edge online' : 'Edge offline'}
                </span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-bold uppercase">{b.branchName}</h3>
              <div className="mt-3 flex items-baseline justify-between tabular-nums">
                <span className="text-xs text-chrome">Revenue this month</span>
                <span className="font-display text-2xl font-extrabold text-emerald-600">{formatBdt(b.revenueMtdBdt)}</span>
              </div>
              <div className="mt-3 flex justify-between text-xs font-semibold tabular-nums">
                <span>Occupancy</span>
                <span>{b.currentOccupancy} / {b.maxOccupancy} ({pct}%)</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-steel">
                <div className="h-full rounded-full bg-crimson" style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
