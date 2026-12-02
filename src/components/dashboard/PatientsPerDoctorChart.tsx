'use client';

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePatientsPerDoctor } from '@/hooks/useDashboard';
import { getApiErrorMessage } from '@/lib/api';
import type { PatientsPerDoctorItem } from '@/types/dashboard';
import { ChartCard } from './ChartCard';

interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    payload?: PatientsPerDoctorItem;
  }[];
}

function DoctorBarTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-semibold text-foreground">{item.name}</p>
      <p className="text-muted-foreground">
        {item.specialization} · {item.hospital}
      </p>
      <p className="mt-1.5 font-semibold text-primary">
        {item.patientCount} {item.patientCount === 1 ? 'patient' : 'patients'}
      </p>
    </div>
  );
}

function shortenDoctorName(name: string): string {
  return name.length > 18 ? `${name.slice(0, 17)}…` : name;
}

export function PatientsPerDoctorChart() {
  const { data, isLoading, isFetching, isError, error, refetch } = usePatientsPerDoctor(10);
  const items = data ?? [];

  return (
    <ChartCard
      title="Top Doctors by Patient Load"
      description="Top 10 physicians ranked by assigned patient count"
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      errorMessage={getApiErrorMessage(error, 'Failed to load patients per doctor.')}
      onRetry={() => void refetch()}
      isEmpty={!isLoading && items.length === 0}
      emptyMessage="Add doctors and assign patients to visualize caseloads."
      heightClassName="h-[340px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border/70" horizontal={false} />
          <XAxis
            type="number"
            allowDecimals={false}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground"
          />
          <YAxis
            type="category"
            dataKey="name"
            width={130}
            tickFormatter={shortenDoctorName}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground"
          />
          <Tooltip content={<DoctorBarTooltip />} cursor={{ fill: 'rgba(13, 148, 136, 0.08)' }} />
          <Bar
            dataKey="patientCount"
            name="Patients"
            fill="#0d9488"
            radius={[0, 6, 6, 0]}
            barSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
