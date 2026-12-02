'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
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
    <div className="rounded-xl border border-border bg-popover px-3.5 py-2.5 font-manrope text-xs text-popover-foreground shadow-[0_8px_20px_rgba(38,50,56,0.12)]">
      <p className="font-nunito text-sm font-semibold text-foreground">{item.name}</p>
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
      action={
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1 font-manrope text-xs font-semibold text-[#27898a] hover:underline dark:text-primary"
        >
          <span>View Doctors</span>
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </Link>
      }
      isLoading={isLoading}
      isFetching={isFetching}
      isError={isError}
      errorMessage={getApiErrorMessage(error, 'Failed to load patients per doctor.')}
      onRetry={() => void refetch()}
      isEmpty={!isLoading && items.length === 0}
      emptyMessage="Add doctors and assign patients to visualize caseloads."
      heightClassName="h-[350px]"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={items} layout="vertical" margin={{ top: 4, right: 20, left: 8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" className="stroke-border/75" horizontal={false} />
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
            width={132}
            tickFormatter={shortenDoctorName}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            className="fill-muted-foreground"
          />
          <Tooltip content={<DoctorBarTooltip />} cursor={{ fill: 'rgba(47, 125, 126, 0.08)' }} />
          <Bar
            dataKey="patientCount"
            name="Patients"
            fill="#2f7d7e"
            radius={[0, 8, 8, 0]}
            barSize={18}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
