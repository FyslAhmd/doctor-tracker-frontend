import Link from 'next/link';
import { ArrowLeft, FileQuestion } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6 text-center">
      <div className="max-w-md rounded-2xl border border-border bg-card p-8 shadow-[0_12px_24px_rgba(38,50,56,0.08)]">
        <span className="mx-auto flex size-13 items-center justify-center rounded-2xl bg-secondary text-primary">
          <FileQuestion className="size-6" strokeWidth={1.75} />
        </span>
        <h1 className="mt-4 font-nunito text-2xl font-bold tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="mt-2 font-manrope text-sm leading-6 text-muted-foreground">
          The page you are looking for does not exist or may have been moved.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-[14px] border border-[#accbcb] bg-[#2c7b7d] px-5 font-manrope text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#236a6c]"
        >
          <ArrowLeft className="size-4" />
          <span>Back to Dashboard</span>
        </Link>
      </div>
    </main>
  );
}
