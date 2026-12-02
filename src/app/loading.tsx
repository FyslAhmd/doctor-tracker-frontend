import { BrandLogo } from '@/components/shared/BrandLogo';

export default function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <BrandLogo size={76} />
        <div className="flex items-center gap-2.5">
          <div className="size-5 animate-spin rounded-full border-2 border-primary/25 border-t-primary" />
          <p className="font-manrope text-sm font-medium text-muted-foreground">
            Loading workspace...
          </p>
        </div>
      </div>
    </div>
  );
}
