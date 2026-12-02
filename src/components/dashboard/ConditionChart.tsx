'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { useDashboardConditions } from '@/hooks/useDashboard';
import { getApiErrorMessage } from '@/lib/api';
import type { PatientCondition } from '@/types/api';
import type { ConditionBreakdownItem } from '@/types/dashboard';
import { ChartCard } from './ChartCard';

const CONDITION_COLORS: Record<PatientCondition, string> = {
  diabetes: '#f59e0b',
  hypertension: '#f43f5e',
  cardiac: '#ef4444',
  asthma: '#0ea5e9',
  fracture: '#f97316',
  infection: '#10b981',
  cancer: '#8b5cf6',
  other: '#64748b',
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
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="font-semibold text-foreground">{CONDITION_LABELS[item.condition]}</p>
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
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      errorMessage={getApiErrorMessage(error, 'Failed to load condition breakdown.')}
      onRetry={() => void refetch()}
      isEmpty={!isLoading && items.length === 0}
      emptyMessage="No patient condition records available yet."
      heightClassName="h-auto min-h-[340px]"
    >
      <div className="grid items-center gap-4 sm:grid-cols-2">
        <div className="relative h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={items}
                dataKey="count"
                nameKey="condition"
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={96}
                paddingAngle={2}
                strokeWidth={0}
              >
                {items.map((entry) => (
                  <Cell
                    key={entry.condition}
                    fill={CONDITION_COLORS[entry.condition] ?? '#64748b'}
                  />
                ))}
              </Pie>
              <Tooltip content={<ConditionTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-2xl font-bold tracking-tight text-foreground">{total}</span>
            <span className="text-[11px] font-medium text-muted-foreground">Total Patients</span>
          </div>
        </div>

        <ul aria-label="Condition breakdown legend" className="space-y-2 text-xs">
          {items.map((item) => (
            <li
              key={item.condition}
              className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-2.5 py-1.5"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: CONDITION_COLORS[item.condition] ?? '#64748b' }}
                />
                <span className="truncate font-medium text-foreground">
                  {CONDITION_LABELS[item.condition]}
                </span>
              </span>
              <span className="shrink-0 text-muted-foreground">
                <span className="font-semibold text-foreground">{item.count}</span> (
                {item.percentage}%)
              </span>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}
