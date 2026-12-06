'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Activity,
  Building2,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Terminal,
  Users,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react';
import { UserRole, type AuthUserProfile } from '@vintage/shared';
import { logoutAndWipe } from '@/lib/dal';
import type { BranchItem } from '@/lib/types';
import { useOnline } from '@/lib/use-online';
import { BrandCrest } from '@/components/ui/BrandCrest';

export interface PortalNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  superAdminOnly?: boolean;
}

const NAV: PortalNavItem[] = [
  { label: 'Live Access', href: '/desk', icon: ShieldCheck },
  { label: 'Super Admin', href: '/admin', icon: LayoutDashboard, superAdminOnly: true },
  { label: 'Member PWA', href: '/member', icon: Users },
  { label: 'Trainer PWA', href: '/trainer', icon: CreditCard },
  { label: 'Simulator', href: '/simulator', icon: Terminal },
  { label: 'Dev Inbox', href: '/dev-inbox', icon: Inbox },
];

const THEME_KEY = 'va-portal-theme';

interface PortalShellProps {
  user: AuthUserProfile;
  branches: BranchItem[];
  selectedBranchId: string;
  onSelectBranch?: (branchId: string) => void;
  title: string;
  subtitle?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function PortalShell({
  user,
  branches,
  selectedBranchId,
  onSelectBranch,
  title,
  subtitle,
  headerActions,
  children,
}: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const online = useOnline();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  // Reception works under bright light, so staff portals default to light.
  const [light, setLight] = useState(true);

  useEffect(() => {
    setLight(localStorage.getItem(THEME_KEY) !== 'dark');
  }, []);

  const toggleTheme = () => {
    setLight((prev) => {
      localStorage.setItem(THEME_KEY, prev ? 'dark' : 'light');
      return !prev;
    });
  };

  const activeBranch = branches.find((b) => b.id === selectedBranchId) ?? branches[0] ?? null;
  const anyBranchOffline = branches.some((b) => !b.edgeNodeOnline);
  const canSwitchBranch = user.role === UserRole.SUPER_ADMIN && Boolean(onSelectBranch);
  const nav = NAV.filter((item) => !item.superAdminOnly || user.role === UserRole.SUPER_ADMIN);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logoutAndWipe();
    router.push('/login');
  };

  const sidebar = (
    <div data-theme="dark" className="flex h-full flex-col bg-obsidian text-chalk">
      <div className="border-b border-steel bg-oxblood-deep p-4">
        <Link href="/" className="flex items-center gap-3">
          <BrandCrest size={42} />
          <div className="min-w-0">
            <p className="font-display text-lg leading-tight font-extrabold tracking-wide uppercase">
              Vintage Aesthetics
            </p>
            <p className="truncate text-xs font-medium text-silver">{user.role.replace('_', ' ')}</p>
          </div>
        </Link>

        <div className="mt-4">
          {canSwitchBranch ? (
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-silver">Branch</span>
              <select
                value={selectedBranchId}
                onChange={(e) => onSelectBranch?.(e.target.value)}
                className="va-field text-xs font-semibold"
              >
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.code} · {branch.name}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p className="flex items-center gap-2 rounded-xl border border-steel bg-obsidian px-3 py-2.5 text-xs font-bold text-chalk">
              <Building2 className="h-4 w-4 text-crimson" strokeWidth={1.75} aria-hidden="true" />
              {activeBranch ? `${activeBranch.code} · ${activeBranch.name}` : 'Branch locked'}
            </p>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Portal">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileMenuOpen(false)}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors ${
                active ? 'bg-crimson text-white' : 'text-chrome hover:bg-iron hover:text-chalk'
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-steel p-3">
        <p className="truncate px-1 text-xs font-bold text-chalk">{user.fullName}</p>
        <p className="mb-3 truncate px-1 text-xs text-chrome">{user.email ?? user.phone}</p>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-steel text-sm font-semibold text-silver transition-colors hover:border-crimson hover:text-chalk disabled:opacity-50"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          {loggingOut ? 'Signing out…' : 'Log out & clear cache'}
        </button>
      </div>
    </div>
  );

  return (
    <div data-theme={light ? 'light' : 'dark'} className="min-h-screen bg-obsidian text-chalk">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-steel lg:block">
        {sidebar}
      </aside>

      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/75" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative z-10 w-64 max-w-[85vw] border-r border-steel">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close menu"
              className="absolute top-3 right-3 z-20 flex h-12 w-12 items-center justify-center rounded-xl text-white"
            >
              <X className="h-5 w-5" strokeWidth={1.75} />
            </button>
            {sidebar}
          </div>
        </div>
      ) : null}

      <div className="flex min-h-screen flex-col lg:pl-60">
        {!online || anyBranchOffline ? (
          <div
            role="alert"
            className="flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-xs font-bold tracking-wider text-zinc-950 uppercase"
          >
            <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            Offline mode: local queue active
            {anyBranchOffline ? ' (edge node disconnected, sync pending)' : ''}
          </div>
        ) : null}

        <header className="sticky top-0 z-20 border-b border-steel bg-iron px-4 py-3 md:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-steel lg:hidden"
              >
                <Menu className="h-5 w-5" strokeWidth={1.75} />
              </button>
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-wide uppercase md:text-3xl">
                  {title}
                </h1>
                {subtitle ? <p className="text-xs text-chrome">{subtitle}</p> : null}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {activeBranch ? (
                <>
                  <p className="flex min-h-12 items-center gap-2 rounded-xl border border-steel bg-obsidian px-3 text-xs font-bold tabular-nums">
                    <Users className="h-4 w-4 text-crimson" strokeWidth={1.75} aria-hidden="true" />
                    <span className="font-display text-base">
                      {activeBranch.currentOccupancy} / {activeBranch.maxOccupancy}
                    </span>
                    <span className="text-chrome">inside</span>
                  </p>
                  <p
                    className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 text-xs font-bold ${
                      activeBranch.edgeNodeOnline
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600'
                        : 'border-amber-500/50 bg-amber-500/15 text-amber-600'
                    }`}
                  >
                    <Activity className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    {activeBranch.edgeNodeOnline ? 'Edge online' : 'Edge offline'}
                  </p>
                </>
              ) : null}

              {headerActions}

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
                className="flex h-12 w-12 items-center justify-center rounded-xl border border-steel bg-obsidian text-chrome transition-colors hover:text-chalk"
              >
                {light ? <Moon className="h-5 w-5" strokeWidth={1.75} /> : <Sun className="h-5 w-5" strokeWidth={1.75} />}
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
