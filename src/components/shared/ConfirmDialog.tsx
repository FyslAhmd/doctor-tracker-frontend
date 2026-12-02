'use client';

import { Loader2, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] gap-5 overflow-y-auto rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_20px_30px_rgba(0,0,0,0.12)] sm:max-w-md sm:p-6"
      >
        <div className="flex items-start gap-3.5 sm:gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-[#fef2f2] text-[#dc2626] dark:bg-red-500/15 dark:text-red-400">
            <Trash2 aria-hidden="true" className="size-5" strokeWidth={1.6} />
          </span>
          <div className="min-w-0 flex-1">
            <DialogTitle className="font-nunito text-xl font-bold leading-7 text-foreground">
              {title}
            </DialogTitle>
            <p className="pt-1.5 font-manrope text-sm leading-5.5 text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
            className="w-full rounded-[14px] border border-border bg-card px-5 py-2.5 font-manrope text-sm font-semibold leading-5 text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50 sm:w-auto"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] bg-[#dc2626] px-5 py-2.5 font-manrope text-sm font-semibold leading-5 text-white transition-colors hover:bg-[#b91c1c] disabled:opacity-60 sm:w-auto"
          >
            {isLoading ? <Loader2 className="size-4 animate-spin" /> : null}
            <span>{isLoading ? 'Processing...' : confirmLabel}</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
