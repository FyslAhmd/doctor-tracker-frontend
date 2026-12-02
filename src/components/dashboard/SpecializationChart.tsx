'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDashboardSpecializations } from '@/hooks/useDashboard';
import { getApiErrorMessage } from '@/lib/api';
import type { SpecializationBreakdownItem } from '@/types/dashboard';
import { ChartCard } from './ChartCard';

interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    payload?: SpecializationBreakdownItem;
  }[];
}

function SpecializationTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 font-manrope text-xs text-popover-foreground shadow-[0_8px_20px_rgba(38,50,56,0.12)]">
      <p className="font-nunito text-sm font-semibold text-foreground">{item.specialization}</p>
      <div className="mt-1.5 space-y-1">
        <p className="text-muted-foreground">
          Doctors: <span className="font-semibold text-foreground">{item.doctorCount}</span>
        </p>
        <p className="text-muted-foreground">
          Total Patients: <span className="font-semibold text-foreground">{item.patientCount}</span>
        </p>
      </div>
    </div>
  );
}

export function SpecializationChart() {
  const { data, isLoading, isFetching, isError, error, refetch } = useDashboardSpecializations();
  const items = data ?? [];

  return (
    <ChartCard
      title="Doctors & Patients by Specialization"
      description="Comparison of active physicians and total patient load across medical departments"
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      errorMessage={getApiErrorMessage(error, 'Failed to load specialization metrics.')}
      onRetry={() => void refetch()}
      isEmpty={!isLoading && items.length === 0}
      emptyMessage="Register doctors to see specialization distribution."
      heightClassName="h-[320px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} margin={{ top: 10, right: 12, left: -12, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border/75" vertical={false} />
          <XAxis
            dataKey="specialization"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            interval={0}
            angle={-18}
            textAnchor="end"
            height={52}
            className="fill-muted-foreground"
          />
          <YAxis
            yAxisId="left"
            allowDecimals={false}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground"
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            allowDecimals={false}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground"
          />
          <Tooltip
            content={<SpecializationTooltip />}
            cursor={{ fill: 'rgba(47, 125, 126, 0.06)' }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Bar
            yAxisId="left"
            dataKey="doctorCount"
            name="Doctors"
            fill="#8fb9a8"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
          <Bar
            yAxisId="right"
            dataKey="patientCount"
            name="Patients"
            fill="#2f7d7e"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
