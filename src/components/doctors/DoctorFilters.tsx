'use client';

import { RotateCcw } from 'lucide-react';
import { SearchInput } from '@/components/shared/SearchInput';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { DoctorFilterOptions, DoctorSortField, SortOrder } from '@/types/doctor';

export type DoctorSortOption = `${DoctorSortField}:${SortOrder}`;

const SORT_OPTIONS: readonly { value: DoctorSortOption; label: string }[] = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'patientCount:desc', label: 'Most patients' },
  { value: 'patientCount:asc', label: 'Fewest patients' },
  { value: 'name:asc', label: 'Name (A–Z)' },
  { value: 'name:desc', label: 'Name (Z–A)' },
] as const;

interface DoctorFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  specialization: string;
  onSpecializationChange: (value: string) => void;
  hospital: string;
  onHospitalChange: (value: string) => void;
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  sortValue: DoctorSortOption;
  onSortChange: (value: DoctorSortOption) => void;
  options?: DoctorFilterOptions;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

const ALL_VALUE = '__all__';

const SELECT_TRIGGER_CLASS =
  'h-10 w-full rounded-[14px] border-border bg-muted px-3 font-manrope text-[13px] text-foreground transition-colors hover:border-[#accbcb]';

export function DoctorFilters({
  search,
  onSearchChange,
  specialization,
  onSpecializationChange,
  hospital,
  onHospitalChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  sortValue,
  onSortChange,
  options,
  hasActiveFilters,
  onClearFilters,
}: DoctorFiltersProps) {
  const currentSortLabel =
    SORT_OPTIONS.find((opt) => opt.value === sortValue)?.label ?? 'Newest first';

  return (
    <div className="space-y-3.5 rounded-2xl border border-border bg-card p-4 shadow-[0_4px_6px_rgba(0,0,0,0.06)]">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search name, specialization, hospital..."
          ariaLabel="Search doctors"
          className="md:col-span-2 lg:col-span-2"
        />

        <Select
          value={specialization || ALL_VALUE}
          onValueChange={(val) => onSpecializationChange(!val || val === ALL_VALUE ? '' : val)}
        >
          <SelectTrigger aria-label="Filter by specialization" className={SELECT_TRIGGER_CLASS}>
            <SelectValue>{specialization || 'All specializations'}</SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value={ALL_VALUE}>All specializations</SelectItem>
            {(options?.specializations ?? []).map((spec) => (
              <SelectItem key={spec} value={spec}>
                {spec}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={hospital || ALL_VALUE}
          onValueChange={(val) => onHospitalChange(!val || val === ALL_VALUE ? '' : val)}
        >
          <SelectTrigger aria-label="Filter by hospital" className={SELECT_TRIGGER_CLASS}>
            <SelectValue>{hospital || 'All hospitals'}</SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value={ALL_VALUE}>All hospitals</SelectItem>
            {(options?.hospitals ?? []).map((hosp) => (
              <SelectItem key={hosp} value={hosp}>
                {hosp}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3 border-t border-border/60 pt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="doctors-date-from"
              className="font-manrope text-xs font-medium text-muted-foreground"
            >
              From
            </label>
            <input
              id="doctors-date-from"
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => onDateFromChange(e.target.value)}
              className="h-9 rounded-[12px] border border-border bg-muted px-2.5 font-manrope text-xs text-foreground outline-none transition focus:border-[#5e9999] focus:bg-card"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="doctors-date-to"
              className="font-manrope text-xs font-medium text-muted-foreground"
            >
              To
            </label>
            <input
              id="doctors-date-to"
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => onDateToChange(e.target.value)}
              className="h-9 rounded-[12px] border border-border bg-muted px-2.5 font-manrope text-xs text-foreground outline-none transition focus:border-[#5e9999] focus:bg-card"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={sortValue}
            onValueChange={(val) => {
              if (val) onSortChange(val as DoctorSortOption);
            }}
          >
            <SelectTrigger
              size="sm"
              aria-label="Sort doctors"
              className="h-9 w-42.5 rounded-[12px] border-border bg-muted font-manrope text-xs"
            >
              <SelectValue>{currentSortLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex h-9 items-center gap-1.5 rounded-[12px] border border-border bg-card px-3 font-manrope text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <RotateCcw className="size-3.5" />
              <span>Clear filters</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
