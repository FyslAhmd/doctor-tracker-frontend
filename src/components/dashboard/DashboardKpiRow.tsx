'use client';

import { Activity, Stethoscope, UserPlus, Users } from 'lucide-react';
import { ErrorState } from '@/components/shared/ErrorState';
import { StatCard } from '@/components/shared/StatCard';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardSummary } from '@/hooks/useDashboard';
import { getApiErrorMessage } from '@/lib/api';

export function DashboardKpiRow() {
  const { data, isLoading, isError, error, refetch } = useDashboardSummary();

  return (
    <section aria-labelledby="clinical-overview-heading" className="space-y-4">
      <h2
        id="clinical-overview-heading"
        className="font-nunito text-xl font-semibold leading-7 text-foreground"
      >
        Clinical Overview
      </h2>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-36.5 rounded-2xl" />
          ))}
        </div>
      ) : isError || !data ? (
        <ErrorState
          title="Could not load summary KPIs"
          message={getApiErrorMessage(error, 'Failed to fetch dashboard summary metrics.')}
          onRetry={() => void refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Doctors"
            value={data.totalDoctors.toLocaleString()}
            icon={Stethoscope}
            tone="teal"
            trendPercent={data.doctorsGrowthPercent}
            trendLabel={`+${data.newDoctorsLast30Days} in 30d`}
          />
          <StatCard
            title="Total Patients"
            value={data.totalPatients.toLocaleString()}
            icon={Users}
            tone="mint"
            trendPercent={data.patientsGrowthPercent}
            trendLabel={`+${data.newPatientsLast30Days} in 30d`}
          />
          <StatCard
            title="Avg Patients / Doctor"
            value={data.avgPatientsPerDoctor.toFixed(1)}
            icon={Activity}
            tone="amber"
            subtitle="Active caseload average"
          />
          <StatCard
            title="New Patients (30d)"
            value={data.newPatientsLast30Days.toLocaleString()}
            icon={UserPlus}
            tone="coral"
            trendPercent={data.patientsGrowthPercent}
            trendLabel={`Prev 30d: ${data.previousPeriod.patients}`}
          />
        </div>
      )}
    </section>
  );
}
