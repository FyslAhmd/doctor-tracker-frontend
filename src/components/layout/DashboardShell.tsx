'use client';

import { useEffect, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';
import { useCurrentUser } from '@/hooks/useAuth';
import { registerUnauthorizedHandler } from '@/lib/api';
import { useAuthStore } from '@/stores/authStore';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface DashboardShellProps {
  children: ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearUser = useAuthStore((state) => state.clearUser);
  const { isLoading, isError } = useCurrentUser();

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      clearUser();
      queryClient.clear();
      router.replace('/login');
    });
  }, [clearUser, queryClient, router]);

  useEffect(() => {
    if (isError) {
      clearUser();
      queryClient.clear();
      router.replace('/login');
    }
  }, [isError, clearUser, queryClient, router]);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <div className="hidden h-dvh shrink-0 lg:flex">
        <Sidebar />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />

        <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 xl:px-10 xl:py-6">
          <div className="mx-auto w-full max-w-360 pb-8">
            {isLoading ? (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Skeleton className="h-9 w-52 rounded-xl" />
                  <Skeleton className="h-4 w-80 rounded-lg" />
                </div>
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  <Skeleton className="h-36 rounded-2xl" />
                  <Skeleton className="h-36 rounded-2xl" />
                  <Skeleton className="h-36 rounded-2xl" />
                  <Skeleton className="h-36 rounded-2xl" />
                </div>
                <Skeleton className="h-80 rounded-2xl" />
              </div>
            ) : (
              children
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
