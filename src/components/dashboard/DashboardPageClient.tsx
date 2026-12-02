'use client';

import { useCallback, useState } from 'react';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { Plus, RefreshCw } from 'lucide-react';
import dynamic from 'next/dynamic';
import { DoctorFormDialog } from '@/components/doctors/DoctorFormDialog';
import { PageHeader } from '@/components/layout/PageHeader';
import { WidgetErrorBoundary } from '@/components/shared/WidgetErrorBoundary';
import { Skeleton } from '@/components/ui/skeleton';
import { dashboardKeys } from '@/hooks/useDashboard';
import { cn } from '@/lib/utils';
import { DashboardKpiRow } from './DashboardKpiRow';

const TrendChart = dynamic(() => import('./TrendChart').then((mod) => mod.TrendChart), {
  ssr: false,
  loading: () => <Skeleton className="h-101.25 w-full rounded-2xl" />,
});

const PatientsPerDoctorChart = dynamic(
  () => import('./PatientsPerDoctorChart').then((mod) => mod.PatientsPerDoctorChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-111.25 w-full rounded-2xl" />,
  }
);

const ConditionChart = dynamic(() => import('./ConditionChart').then((mod) => mod.ConditionChart), {
  ssr: false,
  loading: () => <Skeleton className="h-111.25 w-full rounded-2xl" />,
});

const SpecializationChart = dynamic(
  () => import('./SpecializationChart').then((mod) => mod.SpecializationChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-103.75 w-full rounded-2xl" />,
  }
);

export function DashboardPageClient() {
  const [addDoctorOpen, setAddDoctorOpen] = useState(false);
  const queryClient = useQueryClient();
  const fetchingCount = useIsFetching({ queryKey: dashboardKeys.all });
  const isRefreshing = fetchingCount > 0;

  const handleRefresh = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
  }, [queryClient]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of doctors, patient caseloads, and recent registrations."
        actions={
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Refresh dashboard data"
              className="inline-flex h-10 items-center gap-1.5 rounded-[14px] border border-border bg-card px-3.5 font-manrope text-sm font-medium text-foreground shadow-2xs transition-colors hover:border-[#accbcb] hover:bg-muted disabled:opacity-60"
            >
              <RefreshCw
                aria-hidden="true"
                className={cn('size-4 text-muted-foreground', isRefreshing && 'animate-spin')}
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => setAddDoctorOpen(true)}
              className="inline-flex h-10 items-center gap-1.5 rounded-[14px] border border-[#accbcb] bg-[#2c7b7d] px-4 font-manrope text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#236a6c]"
            >
              <Plus aria-hidden="true" className="size-4" />
              <span>Add Doctor</span>
            </button>
          </div>
        }
      />

      <WidgetErrorBoundary title="Clinical KPIs unavailable">
        <DashboardKpiRow />
      </WidgetErrorBoundary>

      <WidgetErrorBoundary title="Registration trends chart unavailable">
        <TrendChart />
      </WidgetErrorBoundary>

      <div className="grid gap-6 xl:grid-cols-2">
        <WidgetErrorBoundary title="Top doctors chart unavailable">
          <PatientsPerDoctorChart />
        </WidgetErrorBoundary>
        <WidgetErrorBoundary title="Conditions chart unavailable">
          <ConditionChart />
        </WidgetErrorBoundary>
      </div>

      <WidgetErrorBoundary title="Specializations chart unavailable">
        <SpecializationChart />
      </WidgetErrorBoundary>

      <DoctorFormDialog open={addDoctorOpen} onOpenChange={setAddDoctorOpen} />
    </div>
  );
}
