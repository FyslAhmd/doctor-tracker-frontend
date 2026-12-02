'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('Application error boundary caught:', error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 text-center">
      <div className="max-w-md rounded-2xl border border-border bg-card p-8 shadow-[0_12px_24px_rgba(38,50,56,0.08)]">
        <span className="mx-auto flex size-13 items-center justify-center rounded-2xl bg-[#fef2f2] text-[#dc2626] dark:bg-red-500/15 dark:text-red-400">
          <AlertTriangle className="size-6" strokeWidth={1.75} />
        </span>
        <h1 className="mt-4 font-nunito text-2xl font-bold tracking-tight text-foreground">
          Something went wrong
        </h1>
        <p className="mt-2 font-manrope text-sm leading-6 text-muted-foreground">
          An unexpected error occurred while rendering this page. Please try again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-[14px] border border-[#accbcb] bg-[#2c7b7d] px-5 font-manrope text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#236a6c]"
        >
          <RefreshCw className="size-4" />
          <span>Try Again</span>
        </button>
      </div>
    </main>
  );
}
