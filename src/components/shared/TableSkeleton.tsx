import { Skeleton } from '@/components/ui/skeleton';

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 6, columns = 6 }: TableSkeletonProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_1.5px_rgba(0,0,0,0.06)]">
      <div
        className="hidden gap-4 bg-muted px-5 py-4 md:grid"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: columns }, (_, i) => (
          <Skeleton key={i} className="h-4 w-24" />
        ))}
      </div>
      <div className="divide-y divide-border/80">
        {Array.from({ length: rows }, (_, rowIdx) => (
          <div key={rowIdx} className="p-4 sm:px-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="space-y-1.5">
                  <Skeleton className="h-4 w-36" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="hidden h-4 w-28 sm:block" />
              <Skeleton className="hidden h-4 w-24 md:block" />
              <div className="flex items-center gap-1.5">
                <Skeleton className="size-8 rounded-[10px]" />
                <Skeleton className="size-8 rounded-[10px]" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
