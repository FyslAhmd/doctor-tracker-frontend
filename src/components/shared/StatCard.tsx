import { Minus, TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StatCardTone = 'teal' | 'mint' | 'coral' | 'amber';

const ICON_TONES: Record<StatCardTone, string> = {
  teal: 'bg-[#e9f3f2] text-[#27898a] dark:bg-teal-500/15 dark:text-teal-300',
  mint: 'bg-[#f0f7f3] text-[#4b8a76] dark:bg-emerald-500/15 dark:text-emerald-300',
  coral: 'bg-[#fff6f4] text-[#e8876d] dark:bg-rose-500/15 dark:text-rose-300',
  amber: 'bg-[#fff9ed] text-[#d99b10] dark:bg-amber-500/15 dark:text-amber-300',
};

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  tone?: StatCardTone;
  trendPercent?: number;
  trendLabel?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'teal',
  trendPercent,
  trendLabel,
  className,
}: StatCardProps) {
  const hasTrend = trendPercent !== undefined;
  const isPositive = hasTrend && trendPercent > 0;
  const isNegative = hasTrend && trendPercent < 0;

  return (
    <article
      className={cn(
        'relative flex min-h-36.5 min-w-0 flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-[0_4px_8px_rgba(38,50,56,0.06)] transition-shadow hover:shadow-[0_6px_14px_rgba(38,50,56,0.08)]',
        className
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-xl',
            ICON_TONES[tone]
          )}
        >
          <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
        </span>

        {hasTrend ? (
          <span
            className={cn(
              'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-manrope text-xs font-medium leading-4',
              isPositive &&
                'bg-[#edf7ef] text-[#45ad56] dark:bg-emerald-500/15 dark:text-emerald-300',
              isNegative && 'bg-[#fff0ee] text-[#e57067] dark:bg-rose-500/15 dark:text-rose-300',
              !isPositive &&
                !isNegative &&
                'bg-[#f4f6f5] text-[#607d8b] dark:bg-muted dark:text-muted-foreground'
            )}
          >
            {isPositive ? (
              <TrendingUp aria-hidden="true" className="size-3" strokeWidth={2} />
            ) : isNegative ? (
              <TrendingDown aria-hidden="true" className="size-3" strokeWidth={2} />
            ) : (
              <Minus aria-hidden="true" className="size-3" strokeWidth={2} />
            )}
            <span>{isPositive ? `+${trendPercent}%` : `${trendPercent}%`}</span>
          </span>
        ) : null}
      </div>

      <div className="mt-4">
        <p className="font-nunito text-[26px] font-bold leading-8 tracking-tight text-foreground">
          {value}
        </p>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
          <p className="font-manrope text-xs font-medium text-[#5f8096] dark:text-muted-foreground">
            {title}
          </p>
          {trendLabel || subtitle ? (
            <p className="font-manrope text-[11px] text-muted-foreground">
              {trendLabel ?? subtitle}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
