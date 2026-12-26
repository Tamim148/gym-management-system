'use client';

import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { UserRole, type AdminKpisResponse, type ChurnRadarItem } from '@vintage/shared';
import { apiGet, errorMessage, getApiBaseUrl } from '@/lib/api';
import type {
  AuditLogItem,
  BranchItem,
  CampaignItem,
  EquipmentAssetItem,
  FeatureFlagItem,
  MaintenanceTicketItem,
} from '@/lib/types';
import { useRequireRole } from '@/lib/use-session';
import { PortalShell } from '@/components/layout/PortalShell';
import { buttonClass } from '@/components/ui/Button';
import { SkeletonBlock } from '@/components/ui/Skeleton';
import { ToastBanner, type ToastState } from '@/components/ui/ToastBanner';
import { CampaignBuilder } from '@/components/admin/CampaignBuilder';
import { ChurnRadar } from '@/components/admin/ChurnRadar';
import { KpiOverview } from '@/components/admin/KpiOverview';
import { MaintenanceBoard } from '@/components/admin/MaintenanceBoard';
import { SecurityPanel } from '@/components/admin/SecurityPanel';

const ADMIN_ROLES = [UserRole.SUPER_ADMIN] as const;

const SECTIONS = [
  { href: '#overview', label: 'Overview' },
  { href: '#campaigns', label: 'Campaigns' },
  { href: '#churn', label: 'Churn radar' },
  { href: '#maintenance', label: 'Maintenance' },
  { href: '#security', label: 'Flags & audit' },
];

const SECTION_IDS = SECTIONS.map((s) => s.href.slice(1));

/** Id of the section sitting just under the sticky tab bar, so its tab can show as current. */
function useCurrentSection(ready: boolean) {
  const [current, setCurrent] = useState(SECTION_IDS[0]);
  useEffect(() => {
    if (!ready) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setCurrent(hit.target.id);
      },
      { rootMargin: '-140px 0px -65% 0px' },
    );
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ready]);
  return current;
}

export default function AdminPage() {
  const user = useRequireRole(ADMIN_ROLES, '/desk');
  const [loading, setLoading] = useState(true);
  const currentSection = useCurrentSection(!loading);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [branches, setBranches] = useState<BranchItem[]>([]);
  const [kpis, setKpis] = useState<AdminKpisResponse | null>(null);
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [churn, setChurn] = useState<ChurnRadarItem[]>([]);
  const [equipment, setEquipment] = useState<EquipmentAssetItem[]>([]);
  const [tickets, setTickets] = useState<MaintenanceTicketItem[]>([]);
  const [flags, setFlags] = useState<FeatureFlagItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);

  const loadAdminData = useCallback(async () => {
    try {
      const [b, k, c, ch, eq, t, f, a] = await Promise.all([
        apiGet<BranchItem[]>('/api/branches'),
        apiGet<AdminKpisResponse>('/api/admin/kpis'),
        apiGet<CampaignItem[]>('/api/billing/campaigns/all'),
        apiGet<ChurnRadarItem[]>('/api/admin/churn-radar'),
        apiGet<EquipmentAssetItem[]>('/api/facility/equipment'),
        apiGet<MaintenanceTicketItem[]>('/api/facility/tickets'),
        apiGet<FeatureFlagItem[]>('/api/admin/feature-flags'),
        apiGet<AuditLogItem[]>('/api/admin/audit-logs'),
      ]);
      setBranches(b);
      setKpis(k);
      setCampaigns(c);
      setChurn(ch);
      setEquipment(eq);
      setTickets(t);
      setFlags(f);
      setAuditLogs(a);
      setSelectedBranchId((prev) => prev || b[0]?.id || '');
    } catch (err) {
      setToast({ type: 'error', message: errorMessage(err, 'Failed to load admin analytics.') });
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void loadAdminData().finally(() => setLoading(false));
  }, [user, loadAdminData]);

  if (loading || !user) {
    return (
      <div data-theme="light" className="min-h-screen bg-obsidian p-6">
        <div className="mx-auto max-w-6xl space-y-4">
          <SkeletonBlock className="h-24" />
          <div className="grid gap-4 md:grid-cols-4">
            {[0, 1, 2, 3].map((i) => <SkeletonBlock key={i} className="h-28" />)}
          </div>
        </div>
      </div>
    );
  }

  const reload = () => void loadAdminData();

  return (
    <PortalShell
      user={user}
      branches={branches}
      selectedBranchId={selectedBranchId}
      onSelectBranch={setSelectedBranchId}
      title="Admin"
      subtitle="Revenue, campaigns, churn and facilities across all branches"
      headerActions={
        <a
          href={`${getApiBaseUrl()}/api/admin/exports/transactions.csv`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass('primary', 'md', 'text-xs')}
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Export CSV
        </a>
      }
    >
      <div className="space-y-6 pb-20 md:pb-6">
        <nav aria-label="Sections" className="va-card sticky top-[73px] z-10 flex gap-1 overflow-x-auto px-2 py-2 text-xs font-bold text-chrome">
          {SECTIONS.map((s) => (
            <a
              key={s.href}
              href={s.href}
              aria-current={currentSection === s.href.slice(1) ? 'location' : undefined}
              className="flex min-h-10 shrink-0 items-center rounded-lg px-3 transition-colors hover:bg-obsidian hover:text-chalk aria-[current]:bg-crimson aria-[current]:text-white"
            >
              {s.label}
            </a>
          ))}
        </nav>

        <KpiOverview kpis={kpis} />
        <CampaignBuilder branches={branches} campaigns={campaigns} notify={setToast} onCreated={reload} />
        <ChurnRadar items={churn} notify={setToast} />
        <MaintenanceBoard equipment={equipment} tickets={tickets} notify={setToast} onChanged={reload} />
        <SecurityPanel flags={flags} setFlags={setFlags} auditLogs={auditLogs} notify={setToast} />
      </div>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />
    </PortalShell>
  );
}
