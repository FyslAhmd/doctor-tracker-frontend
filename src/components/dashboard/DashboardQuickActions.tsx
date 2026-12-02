'use client';

import Link from 'next/link';
import { PlusCircle, RefreshCw, Stethoscope, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardQuickActionsProps {
  onAddDoctor: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

const ACTION_TONES = {
  teal: 'bg-[#e9f3f2] text-[#27898a] dark:bg-teal-500/15 dark:text-teal-300',
  mint: 'bg-[#f0f7f3] text-[#4b8a76] dark:bg-emerald-500/15 dark:text-emerald-300',
  coral: 'bg-[#fff6f4] text-[#e8876d] dark:bg-rose-500/15 dark:text-rose-300',
  amber: 'bg-[#fff9ed] text-[#d99b10] dark:bg-amber-500/15 dark:text-amber-300',
} as const;

const CARD_BASE =
  'flex min-h-[112px] min-w-0 flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-4 py-4 shadow-[0_4px_8px_rgba(38,50,56,0.05)] transition-all hover:-translate-y-0.5 hover:border-[#accbcb] hover:bg-[#fbfdfc] dark:hover:bg-card/85';

export function DashboardQuickActions({
  onAddDoctor,
  onRefresh,
  isRefreshing = false,
}: DashboardQuickActionsProps) {
  return (
    <section aria-labelledby="quick-actions-heading" className="space-y-4">
      <h2
        id="quick-actions-heading"
        className="font-nunito text-xl font-semibold leading-7 text-foreground"
      >
        Quick Actions
      </h2>

      <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
        <button type="button" onClick={onAddDoctor} className={CARD_BASE}>
          <span
            className={cn('flex size-12 items-center justify-center rounded-xl', ACTION_TONES.teal)}
          >
            <PlusCircle aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          <span className="text-center font-manrope text-sm font-medium text-foreground">
            Add New Doctor
          </span>
        </button>

        <Link href="/doctors" className={CARD_BASE}>
          <span
            className={cn('flex size-12 items-center justify-center rounded-xl', ACTION_TONES.mint)}
          >
            <Stethoscope aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          <span className="text-center font-manrope text-sm font-medium text-foreground">
            Doctors Directory
          </span>
        </Link>

        <Link href="/patients" className={CARD_BASE}>
          <span
            className={cn(
              'flex size-12 items-center justify-center rounded-xl',
              ACTION_TONES.coral
            )}
          >
            <Users aria-hidden="true" className="size-5" strokeWidth={1.8} />
          </span>
          <span className="text-center font-manrope text-sm font-medium text-foreground">
            Patient Directory
          </span>
        </Link>

        <button type="button" onClick={onRefresh} className={CARD_BASE}>
          <span
            className={cn(
              'flex size-12 items-center justify-center rounded-xl',
              ACTION_TONES.amber
            )}
          >
            <RefreshCw
              aria-hidden="true"
              className={cn('size-5', isRefreshing ? 'animate-spin' : '')}
              strokeWidth={1.8}
            />
          </span>
          <span className="text-center font-manrope text-sm font-medium text-foreground">
            Refresh Analytics
          </span>
        </button>
      </div>
    </section>
  );
}
