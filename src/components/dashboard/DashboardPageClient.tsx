'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { DoctorFormDialog } from '@/components/doctors/DoctorFormDialog';
import { PageHeader } from '@/components/layout/PageHeader';
import { Skeleton } from '@/components/ui/skeleton';
import { dashboardKeys } from '@/hooks/useDashboard';
import { DashboardKpiRow } from './DashboardKpiRow';
import { DashboardQuickActions } from './DashboardQuickActions';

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
  const queryClient = useQueryClient();
  const [addDoctorOpen, setAddDoctorOpen] = useState(false);
  const fetchingDashboardCount = useIsFetching({ queryKey: dashboardKeys.all });

  const handleRefresh = () => {
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    toast.success('Refreshing clinical analytics...');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Welcome back. Here's what's happening across your clinical platform today."
      />

      <DashboardKpiRow />

      <DashboardQuickActions
        onAddDoctor={() => setAddDoctorOpen(true)}
        onRefresh={handleRefresh}
        isRefreshing={fetchingDashboardCount > 0}
      />

      <TrendChart />

      <div className="grid gap-6 xl:grid-cols-2">
        <PatientsPerDoctorChart />
        <ConditionChart />
      </div>

      <SpecializationChart />

      <DoctorFormDialog open={addDoctorOpen} onOpenChange={setAddDoctorOpen} />
    </div>
  );
}
