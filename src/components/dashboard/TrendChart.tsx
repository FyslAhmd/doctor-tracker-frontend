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
import { useDashboardTrends } from '@/hooks/useDashboard';
import { getApiErrorMessage } from '@/lib/api';
import { cn } from '@/lib/utils';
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
    <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 font-manrope text-xs text-popover-foreground shadow-[0_8px_20px_rgba(38,50,56,0.12)]">
      <p className="font-nunito text-sm font-semibold text-foreground">
        {point?.label ?? point?.date}
      </p>
      <div className="mt-1.5 space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-5">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="size-2 rounded-full" style={{ backgroundColor: entry.color }} />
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
          ? 'Monthly patient and doctor registration volume across the past 12 months'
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
          className="inline-flex items-center rounded-xl border border-border bg-muted p-1"
        >
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setRange(option.value)}
              className={cn(
                'rounded-lg px-3 py-1 font-manrope text-xs font-semibold transition-colors',
                range === option.value
                  ? 'bg-primary text-primary-foreground shadow-2xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={series} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
          <defs>
            <linearGradient id="patientsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2f7d7e" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#2f7d7e" stopOpacity={0.02} />
            </linearGradient>
            <linearGradient id="doctorsAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8fb9a8" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#8fb9a8" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border/75" vertical={false} />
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
            stroke="#2f7d7e"
            strokeWidth={2.4}
            fill="url(#patientsAreaGrad)"
            activeDot={{ r: 5, fill: '#2f7d7e', strokeWidth: 2, stroke: '#ffffff' }}
          />
          <Area
            type="monotone"
            dataKey="doctors"
            name="Doctors"
            stroke="#8fb9a8"
            strokeWidth={2}
            fill="url(#doctorsAreaGrad)"
            activeDot={{ r: 4, fill: '#8fb9a8', strokeWidth: 2, stroke: '#ffffff' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
