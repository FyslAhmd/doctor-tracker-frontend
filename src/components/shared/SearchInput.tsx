'use client';

import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className,
}: SearchInputProps) {
  return (
    <label
      className={cn(
        'relative flex h-10 min-w-0 items-center gap-2 rounded-[14px] border border-border bg-muted px-3 transition-colors focus-within:border-[#5e9999] focus-within:bg-card',
        className
      )}
    >
      <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <span className="sr-only">{ariaLabel}</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="min-w-0 flex-1 bg-transparent pr-6 font-manrope text-sm text-foreground outline-none placeholder:text-muted-foreground/75"
      />
      {value.length > 0 ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute right-2.5 flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-border/60 hover:text-foreground"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </label>
  );
}
