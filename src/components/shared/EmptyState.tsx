import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-input bg-card px-6 py-12 text-center shadow-[0_2px_6px_rgba(38,50,56,0.04)]',
        className
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
        <Icon className="size-6" strokeWidth={1.7} />
      </div>
      <h3 className="mt-4 font-nunito text-lg font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm font-manrope text-sm text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
