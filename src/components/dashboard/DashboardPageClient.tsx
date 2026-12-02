'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { DoctorFormDialog } from '@/components/doctors/DoctorFormDialog';
import { PageHeader } from '@/components/layout/PageHeader';
import { WidgetErrorBoundary } from '@/components/shared/WidgetErrorBoundary';
import { Skeleton } from '@/components/ui/skeleton';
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


  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Welcome back. Here's what's happening across your clinical platform today."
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
