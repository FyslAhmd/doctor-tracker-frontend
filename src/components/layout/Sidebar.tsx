'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Activity, LogOut } from 'lucide-react';
import { useLogout } from '@/hooks/useAuth';
import { APP_NAME } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/stores/authStore';
import { isNavItemActive, NAV_ITEMS } from './navItems';

interface SidebarProps {
  onNavigate?: () => void;
  className?: string;
}

function getInitials(name?: string): string {
  if (!name) return 'AD';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) ?? 'AD').toUpperCase();
}

export function Sidebar({ onNavigate, className }: SidebarProps) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();

  const handleLogout = () => {
    onNavigate?.();
    logoutMutation.mutate();
  };

  return (
    <aside
      aria-label="Dashboard navigation"
      className={cn(
        'flex h-full w-68 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground',
        className
      )}
    >
      {/* Brand Lockup */}
      <div className="relative flex h-22 shrink-0 items-center gap-3 px-6">
        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[0_4px_10px_rgba(47,125,126,0.2)]">
            <Activity className="size-5" strokeWidth={2.1} />
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate font-nunito text-base font-bold tracking-tight text-foreground">
              {APP_NAME}
            </p>
            <p className="truncate font-manrope text-[11px] font-medium text-muted-foreground">
              Clinical Admin
            </p>
          </div>
        </Link>
        <span
          aria-hidden="true"
          className="absolute right-6 bottom-0 left-6 h-px bg-linear-to-r from-transparent via-border to-transparent"
        />
      </div>

      {/* Navigation Links */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-5 py-6">
        <nav aria-label="Main navigation" className="flex flex-col gap-2">
          <p className="px-2 font-nunito text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            Menu
          </p>
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = isNavItemActive(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex h-10 items-center gap-2.5 rounded-xl px-3 font-nunito text-sm font-medium leading-5 tracking-[-0.084px] transition-colors',
                    active
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-[0_1px_1px_rgba(0,0,0,0.05)]'
                      : 'text-sidebar-foreground hover:bg-sidebar-accent/55 hover:text-foreground'
                  )}
                >
                  <Icon
                    aria-hidden="true"
                    className={cn(
                      'size-4.5 shrink-0',
                      active ? 'text-primary' : 'text-muted-foreground'
                    )}
                    strokeWidth={1.85}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Footer Profile & Direct Logout */}
      <div className="relative flex shrink-0 flex-col gap-2 px-4 py-4">
        <span
          aria-hidden="true"
          className="absolute top-0 right-6 left-6 h-px bg-linear-to-r from-transparent via-border to-transparent"
        />

        <div className="flex items-center gap-3 rounded-xl px-2.5 py-2">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-nunito text-sm font-bold text-primary-foreground shadow-2xs">
            {getInitials(user?.name)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-nunito text-sm font-semibold leading-5 text-foreground">
              {user?.name ?? 'System Admin'}
            </p>
            <p className="truncate font-manrope text-xs leading-4 text-muted-foreground">
              {user?.email ?? 'Administrator'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={logoutMutation.isPending}
          className="flex h-9 w-full items-center gap-2.5 rounded-xl px-3 font-nunito text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent/55 hover:text-foreground disabled:opacity-50"
        >
          <LogOut aria-hidden="true" className="size-4.5 shrink-0 text-muted-foreground" />
          <span>{logoutMutation.isPending ? 'Logging out...' : 'Log out'}</span>
        </button>
      </div>
    </aside>
  );
}
