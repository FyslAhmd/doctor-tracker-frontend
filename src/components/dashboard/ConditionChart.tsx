'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useDashboardConditions } from '@/hooks/useDashboard';
import { getApiErrorMessage } from '@/lib/api';
import type { PatientCondition } from '@/types/api';
import type { ConditionBreakdownItem } from '@/types/dashboard';
import { ChartCard } from './ChartCard';

const CONDITION_COLORS: Record<PatientCondition, string> = {
  asthma: '#2f7d7e',
  diabetes: '#8fb9a8',
  cardiac: '#f5af9a',
  hypertension: '#efb622',
  cancer: '#5f8096',
  infection: '#6ba69d',
  fracture: '#d9967a',
  other: '#9ab0a9',
};

const CONDITION_LABELS: Record<PatientCondition, string> = {
  diabetes: 'Diabetes',
  hypertension: 'Hypertension',
  cardiac: 'Cardiac',
  asthma: 'Asthma',
  fracture: 'Fracture',
  infection: 'Infection',
  cancer: 'Cancer',
  other: 'Other',
};

interface CustomTooltipProps {
  active?: boolean;
  payload?: {
    payload?: ConditionBreakdownItem;
  }[];
}

function ConditionTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0]?.payload;
  if (!item) return null;

  return (
    <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 font-manrope text-xs text-popover-foreground shadow-[0_8px_20px_rgba(38,50,56,0.12)]">
      <p className="font-nunito text-sm font-semibold text-foreground">
        {CONDITION_LABELS[item.condition]}
      </p>
      <p className="mt-1 text-muted-foreground">
        <span className="font-semibold text-foreground">{item.count}</span> patients (
        {item.percentage}%)
      </p>
    </div>
  );
}

export function ConditionChart() {
  const { data, isLoading, isFetching, isError, error, refetch } = useDashboardConditions();
  const items = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <ChartCard
      title="Patients by Condition"
      description="Clinical distribution across recorded medical conditions"
      action={
        <Link
          href="/patients"
          className="inline-flex items-center gap-1 font-manrope text-xs font-semibold text-[#27898a] hover:underline dark:text-primary"
        >
          <span>View Patients</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      errorMessage={getApiErrorMessage(error, 'Failed to load condition breakdown.')}
      onRetry={() => void refetch()}
      isEmpty={!isLoading && items.length === 0}
      emptyMessage="No patient condition records available yet."
      heightClassName="h-auto min-h-[350px]"
    >
      <div className="grid items-center gap-6 sm:grid-cols-[220px_minmax(0,1fr)]">
        {/* Donut chart with elevated white center cutout (matching Bright Horizons) */}
        <div className="relative mx-auto size-52.5 w-full max-w-55">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={items}
                dataKey="count"
                nameKey="condition"
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={94}
                paddingAngle={2}
                strokeWidth={0}
              >
                {items.map((entry) => (
                  <Cell
                    key={entry.condition}
                    fill={CONDITION_COLORS[entry.condition] ?? '#9ab0a9'}
                  />
                ))}
              </Pie>
              <Tooltip content={<ConditionTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 m-auto flex size-28 flex-col items-center justify-center rounded-full bg-card shadow-xs">
            <span className="font-nunito text-2xl font-bold leading-7 text-foreground">
              {total.toLocaleString()}
            </span>
            <span className="font-manrope text-[11px] font-medium text-[#5f8096] dark:text-muted-foreground">
              Total Patients
            </span>
          </div>
        </div>

        {/* Progress-bar legend breakdown (matching membership-distribution.tsx) */}
        <ul aria-label="Condition breakdown legend" className="space-y-3">
          {items.map((item) => {
            const color = CONDITION_COLORS[item.condition] ?? '#9ab0a9';
            return (
              <li key={item.condition}>
                <div className="flex items-center justify-between gap-2 font-manrope text-xs sm:text-sm">
                  <span className="flex min-w-0 items-center gap-2 text-foreground">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <span className="truncate font-medium">{CONDITION_LABELS[item.condition]}</span>
                  </span>
                  <span className="shrink-0 font-semibold text-foreground">
                    {item.count}{' '}
                    <span className="font-normal text-muted-foreground">({item.percentage}%)</span>
                  </span>
                </div>
                <div className="mt-1.5 ml-4.5 h-1.5 overflow-hidden rounded-full bg-[#edf1f1] dark:bg-muted">
                  <span
                    className="block h-full rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${item.percentage}%`, backgroundColor: color }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </ChartCard>
  );
}
