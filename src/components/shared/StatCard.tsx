import { Minus, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trendPercent?: number;
  trendLabel?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trendPercent,
  trendLabel = 'vs prev 30d',
  className,
}: StatCardProps) {
  const hasTrend = trendPercent !== undefined;
  const isPositive = hasTrend && trendPercent > 0;
  const isNegative = hasTrend && trendPercent < 0;

  return (
    <Card className={cn('rounded-xl border-border shadow-2xs', className)}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {title}
            </p>
            <p className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{value}</p>
          </div>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Icon className="h-5 w-5" />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {hasTrend ? (
            <span
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium',
                isPositive && 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
                isNegative && 'bg-rose-500/15 text-rose-700 dark:text-rose-300',
                !isPositive && !isNegative && 'bg-muted text-muted-foreground'
              )}
            >
              {isPositive ? (
                <TrendingUp className="h-3 w-3" />
              ) : isNegative ? (
                <TrendingDown className="h-3 w-3" />
              ) : (
                <Minus className="h-3 w-3" />
              )}
              <span>{isPositive ? `+${trendPercent}%` : `${trendPercent}%`}</span>
            </span>
          ) : null}

          {hasTrend && trendLabel ? (
            <span className="text-muted-foreground">{trendLabel}</span>
          ) : null}

          {subtitle ? <span className="text-muted-foreground">{subtitle}</span> : null}
        </div>
      </CardContent>
    </Card>
  );
}
