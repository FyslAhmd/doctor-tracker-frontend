'use client';

import { RotateCcw } from 'lucide-react';
import { SearchInput } from '@/components/shared/SearchInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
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
          <SelectTrigger aria-label="Filter by specialization" className="h-9 w-full">
            <SelectValue>{specialization || 'All specializations'}</SelectValue>
          </SelectTrigger>
          <SelectContent>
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
          <SelectTrigger aria-label="Filter by hospital" className="h-9 w-full">
            <SelectValue>{hospital || 'All hospitals'}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All hospitals</SelectItem>
            {(options?.hospitals ?? []).map((hosp) => (
              <SelectItem key={hosp} value={hosp}>
                {hosp}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <label htmlFor="doctors-date-from" className="text-xs text-muted-foreground">
              From
            </label>
            <Input
              id="doctors-date-from"
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => onDateFromChange(e.target.value)}
              className="h-8 w-auto text-xs"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label htmlFor="doctors-date-to" className="text-xs text-muted-foreground">
              To
            </label>
            <Input
              id="doctors-date-to"
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(e) => onDateToChange(e.target.value)}
              className="h-8 w-auto text-xs"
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
            <SelectTrigger size="sm" aria-label="Sort doctors" className="h-8 w-[165px]">
              <SelectValue>{currentSortLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters ? (
            <Button variant="ghost" size="sm" onClick={onClearFilters} className="h-8">
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Clear filters</span>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
