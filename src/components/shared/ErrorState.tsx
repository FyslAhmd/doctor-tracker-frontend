'use client';

import { AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  title = 'Unable to load data',
  message = 'Please check your connection and try again.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#e57373] bg-[#fff5f5] px-6 py-10 text-center font-manrope dark:border-red-500/40 dark:bg-red-500/10',
        className
      )}
    >
      <div className="flex size-11 items-center justify-center rounded-[14px] bg-[#fef2f2] text-[#dc2626] dark:bg-red-500/15 dark:text-red-400">
        <AlertCircle className="size-5" strokeWidth={1.75} />
      </div>
      <h3 className="mt-3 font-nunito text-base font-semibold text-[#c62828] dark:text-red-300">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs text-muted-foreground sm:text-sm">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-manrope text-xs font-semibold text-primary-foreground shadow-2xs transition-colors hover:bg-[#236a6c]"
        >
          <RefreshCw className="size-3.5" />
          <span>Try Again</span>
        </button>
      ) : null}
    </div>
  );
}
