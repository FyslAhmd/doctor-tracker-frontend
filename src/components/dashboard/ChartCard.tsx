'use client';

import type { ReactNode } from 'react';
import { BarChart3 } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

interface ChartCardProps {
  title: string;
  description?: string;
  action?: ReactNode;
  isLoading?: boolean;
  isFetching?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  isEmpty?: boolean;
  emptyMessage?: string;
  heightClassName?: string;
  children: ReactNode;
}

export function ChartCard({
  title,
  description,
  action,
  isLoading,
  isFetching,
  isError,
  errorMessage,
  onRetry,
  isEmpty,
  emptyMessage = 'No analytics data available for this view yet.',
  heightClassName = 'h-[300px]',
  children,
}: ChartCardProps) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-[0_4px_8px_rgba(38,50,56,0.05)] sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-0.5">
          <h3 className="font-nunito text-lg font-semibold leading-7 text-foreground sm:text-xl">
            {title}
          </h3>
          {description ? (
            <p className="font-manrope text-xs leading-5 text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>

      <div className="mt-5">
        {isLoading ? (
          <Skeleton className={cn('w-full rounded-xl', heightClassName)} />
        ) : isError ? (
          <ErrorState
            title="Widget unavailable"
            message={errorMessage ?? 'Could not load this chart.'}
            onRetry={onRetry}
            className="min-h-65"
          />
        ) : isEmpty ? (
          <EmptyState
            icon={BarChart3}
            title="No data yet"
            description={emptyMessage}
            className="min-h-65"
          />
        ) : (
          <div
            className={cn(
              'w-full transition-opacity',
              heightClassName,
              isFetching ? 'opacity-65' : 'opacity-100'
            )}
          >
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
