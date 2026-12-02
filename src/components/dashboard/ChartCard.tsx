'use client';

import type { ReactNode } from 'react';
import { BarChart3 } from 'lucide-react';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    <Card className="rounded-xl border-border shadow-2xs">
      <CardHeader className="flex flex-col gap-3 pb-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <CardTitle className="text-base font-semibold tracking-tight">{title}</CardTitle>
          {description ? (
            <CardDescription className="text-xs">{description}</CardDescription>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </CardHeader>

      <CardContent className="pt-2">
        {isLoading ? (
          <Skeleton className={cn('w-full rounded-xl', heightClassName)} />
        ) : isError ? (
          <ErrorState
            title="Widget unavailable"
            message={errorMessage ?? 'Could not load this chart.'}
            onRetry={onRetry}
            className="min-h-[260px]"
          />
        ) : isEmpty ? (
          <EmptyState
            icon={BarChart3}
            title="No data yet"
            description={emptyMessage}
            className="min-h-[260px]"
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
      </CardContent>
    </Card>
  );
}
