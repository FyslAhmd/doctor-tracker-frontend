'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Stethoscope, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { dashboardKeys } from '@/hooks/useDashboard';
import { DashboardKpiRow } from './DashboardKpiRow';

const TrendChart = dynamic(() => import('./TrendChart').then((mod) => mod.TrendChart), {
  ssr: false,
  loading: () => <Skeleton className="h-[395px] w-full rounded-xl" />,
});

const PatientsPerDoctorChart = dynamic(
  () => import('./PatientsPerDoctorChart').then((mod) => mod.PatientsPerDoctorChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[425px] w-full rounded-xl" />,
  }
);

const ConditionChart = dynamic(() => import('./ConditionChart').then((mod) => mod.ConditionChart), {
  ssr: false,
  loading: () => <Skeleton className="h-[425px] w-full rounded-xl" />,
});

const SpecializationChart = dynamic(
  () => import('./SpecializationChart').then((mod) => mod.SpecializationChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[405px] w-full rounded-xl" />,
  }
);

export function DashboardPageClient() {
  const queryClient = useQueryClient();

  const handleRefresh = () => {
    void queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Real-time clinical operations overview aggregated from MongoDB."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh}>
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </Button>
            <Link href="/doctors" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <Stethoscope className="h-3.5 w-3.5" />
              <span>Doctors</span>
            </Link>
            <Link href="/patients" className={buttonVariants({ size: 'sm' })}>
              <Users className="h-3.5 w-3.5" />
              <span>Patients</span>
            </Link>
          </div>
        }
      />

      <DashboardKpiRow />

      <TrendChart />

      <div className="grid gap-6 xl:grid-cols-2">
        <PatientsPerDoctorChart />
        <ConditionChart />
      </div>

      <SpecializationChart />
    </div>
  );
}
