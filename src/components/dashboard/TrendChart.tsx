'use client';

import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { useDashboardTrends } from '@/hooks/useDashboard';
import { getApiErrorMessage } from '@/lib/api';
import type { TrendPoint, TrendRange } from '@/types/dashboard';
import { ChartCard } from './ChartCard';

const RANGE_OPTIONS: readonly { value: TrendRange; label: string }[] = [
  { value: '7d', label: '7 Days' },
  { value: '30d', label: '30 Days' },
  { value: '12m', label: '12 Months' },
] as const;

interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    name?: string;
    value?: number;
    color?: string;
    payload?: TrendPoint;
  }[];
}

function TrendTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;

  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-semibold text-foreground">{point?.label ?? point?.date}</p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
              {entry.name}
            </span>
            <span className="font-semibold text-foreground">{entry.value ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TrendChart() {
  const [range, setRange] = useState<TrendRange>('30d');
  const { data, isLoading, isFetching, isError, error, refetch } = useDashboardTrends(range);

  const series = data?.series ?? [];
  const hasAnyValues = series.some((point) => point.patients > 0 || point.doctors > 0);

  return (
    <ChartCard
      title="Registrations Over Time"
      description={
        range === '12m'
          ? 'Monthly patient and doctor registration volume over the last 12 months'
          : `Daily patient and doctor registrations over the last ${range === '7d' ? '7' : '30'} days`
      }
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      errorMessage={getApiErrorMessage(error, 'Failed to load registration trend data.')}
      onRetry={() => void refetch()}
      isEmpty={!isLoading && series.length > 0 && !hasAnyValues}
      emptyMessage="No patient or doctor registrations recorded in this period."
      heightClassName="h-[310px]"
      action={
        <div
          role="group"
          aria-label="Trend time range"
          className="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5"
        >
          {RANGE_OPTIONS.map((option) => (
            <Button
              key={option.value}
              type="button"
              size="sm"
              variant={range === option.value ? 'default' : 'ghost'}
              onClick={() => setRange(option.value)}
              className="h-7 px-2.5 text-xs"
            >
              {option.label}
            </Button>
          ))}
        </div>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="patientsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0d9488" stopOpacity={0.32} />
              <stop offset="95%" stopColor="#0d9488" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="doctorsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.22} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border/70" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={24}
            className="fill-muted-foreground"
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground"
          />
          <Tooltip content={<TrendTooltip />} />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
          <Area
            type="monotone"
            dataKey="patients"
            name="Patients"
            stroke="#0d9488"
            strokeWidth={2.2}
            fill="url(#patientsAreaGrad)"
            activeDot={{ r: 5 }}
          />
          <Area
            type="monotone"
            dataKey="doctors"
            name="Doctors"
            stroke="#3b82f6"
            strokeWidth={1.8}
            fill="url(#doctorsAreaGrad)"
            activeDot={{ r: 4 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
