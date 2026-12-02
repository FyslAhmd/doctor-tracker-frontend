'use client';

import { Activity, Stethoscope, UserPlus, Users } from 'lucide-react';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatCard } from '@/components/shared/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardSummary } from '@/hooks/useDashboard';
import { getApiErrorMessage } from '@/lib/api';

export function DashboardKpiRow() {
  const { data, isLoading, isError, error, refetch } = useDashboardSummary();

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[126px] rounded-xl" />
        ))}
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        title="Could not load summary KPIs"
        message={getApiErrorMessage(error, 'Failed to fetch dashboard summary metrics.')}
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <section
      aria-label="Key performance indicators"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <StatCard
        title="Total Doctors"
        value={data.totalDoctors.toLocaleString()}
        icon={Stethoscope}
        trendPercent={data.doctorsGrowthPercent}
        trendLabel={`+${data.newDoctorsLast30Days} in 30d`}
      />
      <StatCard
        title="Total Patients"
        value={data.totalPatients.toLocaleString()}
        icon={Users}
        trendPercent={data.patientsGrowthPercent}
        trendLabel={`+${data.newPatientsLast30Days} in 30d`}
      />
      <StatCard
        title="Avg Patients / Doctor"
        value={data.avgPatientsPerDoctor.toFixed(1)}
        icon={Activity}
        subtitle="Across all active physicians"
      />
      <StatCard
        title="New Patients (30d)"
        value={data.newPatientsLast30Days.toLocaleString()}
        icon={UserPlus}
        trendPercent={data.patientsGrowthPercent}
        trendLabel={`prev 30d: ${data.previousPeriod.patients}`}
      />
    </section>
  );
}
