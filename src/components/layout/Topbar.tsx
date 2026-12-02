'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  LogOut,
  Moon,
  Search,
  ShieldCheck,
  Stethoscope,
  Sun,
  Users,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useLogout } from '@/hooks/useAuth';
import { useAuthStore } from '@/stores/authStore';
import { MobileNav } from './MobileNav';
import { getPageTitleFromPath } from './navItems';

function getInitials(name?: string): string {
  if (!name) return 'AD';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase();
  }
  return (parts[0]?.slice(0, 2) ?? 'AD').toUpperCase();
}

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const { resolvedTheme, setTheme } = useTheme();
  const [quickQuery, setQuickQuery] = useState('');

  const pageTitle = getPageTitleFromPath(pathname);

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  const handleQuickSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = quickQuery.trim();
    if (!trimmed) return;
    const target = pathname.startsWith('/patients') ? '/patients' : '/doctors';
    router.push(`${target}?search=${encodeURIComponent(trimmed)}`);
    setQuickQuery('');
  };

  return (
    <header
      aria-label="Dashboard header"
      className="sticky top-0 z-30 flex h-18 shrink-0 items-center justify-between gap-3 border-b border-sidebar-border bg-sidebar/95 px-4 backdrop-blur-xs sm:px-6 xl:px-10"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <MobileNav />
        <p className="truncate font-nunito text-base font-semibold tracking-tight text-foreground md:hidden">
          {pageTitle}
        </p>

        {/* Warm blush quick-jump search bar (matching Bright Horizons header) */}
        <form onSubmit={handleQuickSearch} className="hidden w-full max-w-md md:block">
          <label className="flex h-10 w-full items-center gap-2 rounded-xl border border-[#fce9e3] bg-[#fbf6f4] px-3.5 transition-colors focus-within:border-[#accbcb] focus-within:bg-card dark:border-border dark:bg-muted">
            <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
            <span className="sr-only">Quick search doctors or patients</span>
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={
                pathname.startsWith('/patients')
                  ? 'Quick search patients and press Enter...'
                  : 'Quick search doctors and press Enter...'
              }
              className="min-w-0 flex-1 bg-transparent font-nunito text-xs font-medium text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
        </form>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={handleToggleTheme}
          aria-label="Toggle color theme"
          className="relative flex size-10 items-center justify-center rounded-lg bg-[#e9f1ee] text-[#27494e] transition-colors hover:bg-[#dceae5] dark:bg-secondary dark:text-primary"
        >
          <Sun className="size-4.5 scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute size-4.5 scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label="Account menu"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-nunito text-sm font-bold text-primary-foreground shadow-2xs transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            }
          >
            {getInitials(user?.name)}
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            sideOffset={10}
            className="w-72 rounded-2xl border border-border bg-popover p-3 shadow-[0_2px_19px_1px_rgba(39,69,67,0.04),0_2px_6px_rgba(30,36,44,0.11)]"
          >
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-2 font-normal">
                <div className="flex items-center gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-[#d8ddd9] bg-primary font-nunito text-base font-bold text-primary-foreground dark:border-border">
                    {getInitials(user?.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-nunito text-sm font-semibold text-foreground">
                      {user?.name ?? 'System Admin'}
                    </p>
                    <p className="truncate font-manrope text-xs text-muted-foreground">
                      {user?.email}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 font-manrope text-[10px] font-semibold uppercase tracking-wide text-primary">
                      <ShieldCheck className="size-3" />
                      {user?.role ?? 'admin'}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="my-2" />

            <DropdownMenuGroup>
              <DropdownMenuItem
                render={<Link href="/dashboard" />}
                className="h-9 rounded-xl px-2.5 font-manrope text-sm"
              >
                <LayoutDashboard className="size-4 text-muted-foreground" />
                <span>Dashboard Overview</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href="/doctors" />}
                className="h-9 rounded-xl px-2.5 font-manrope text-sm"
              >
                <Stethoscope className="size-4 text-muted-foreground" />
                <span>Doctors Directory</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                render={<Link href="/patients" />}
                className="h-9 rounded-xl px-2.5 font-manrope text-sm"
              >
                <Users className="size-4 text-muted-foreground" />
                <span>Patients Directory</span>
              </DropdownMenuItem>
            </DropdownMenuGroup>

            <DropdownMenuSeparator className="my-2" />

            <DropdownMenuItem
              variant="destructive"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
              className="h-9 rounded-xl px-2.5 font-manrope text-sm font-medium"
            >
              <LogOut className="size-4" />
              <span>{logoutMutation.isPending ? 'Signing out...' : 'Sign Out'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
