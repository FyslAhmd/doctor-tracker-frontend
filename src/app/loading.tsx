export default function Loading() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="size-9 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <p className="font-manrope text-sm font-medium text-muted-foreground">
          Loading workspace...
        </p>
      </div>
    </div>
  );
}
