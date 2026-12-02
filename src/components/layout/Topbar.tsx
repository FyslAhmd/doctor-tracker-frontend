'use client';

import { usePathname } from 'next/navigation';
import { LogOut, Moon, Sun, ShieldCheck } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const second = parts[1]?.[0] ?? '';
  return (first + second || first || 'AD').toUpperCase();
}

export function Topbar() {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogout();
  const { resolvedTheme, setTheme } = useTheme();

  const pageTitle = getPageTitleFromPath(pathname);

  const handleToggleTheme = () => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex items-center gap-3">
        <MobileNav />
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
          {pageTitle}
        </h2>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleToggleTheme}
          aria-label="Toggle color theme"
        >
          <Sun className="h-4 w-4 scale-100 rotate-0 transition-transform dark:scale-0 dark:-rotate-90" />
          <Moon className="absolute h-4 w-4 scale-0 rotate-90 transition-transform dark:scale-100 dark:rotate-0" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                className="flex h-9 items-center gap-2.5 rounded-xl px-2 hover:bg-muted"
                aria-label="Account menu"
              />
            }
          >
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                {getInitials(user?.name)}
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-left sm:block">
              <p className="text-xs font-medium leading-none text-foreground">
                {user?.name ?? 'Admin'}
              </p>
              <p className="mt-0.5 text-[11px] leading-none text-muted-foreground">
                {user?.email ?? ''}
              </p>
            </div>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col gap-0.5 py-0.5">
                  <p className="text-sm font-medium text-foreground">{user?.name ?? 'Admin'}</p>
                  <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                  <span className="mt-1 inline-flex w-fit items-center gap-1 rounded-md bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-primary">
                    <ShieldCheck className="h-3 w-3" />
                    {user?.role ?? 'admin'}
                  </span>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate()}
            >
              <LogOut className="h-4 w-4" />
              <span>{logoutMutation.isPending ? 'Signing out...' : 'Sign out'}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
