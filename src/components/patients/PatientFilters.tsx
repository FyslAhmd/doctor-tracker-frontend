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
import { PATIENT_CONDITIONS, PATIENT_GENDERS } from '@/lib/constants';
import type { PatientCondition, PatientGender } from '@/types/api';
import type { Doctor, SortOrder } from '@/types/doctor';
import type { PatientSortField } from '@/types/patient';

export type PatientSortOption = `${PatientSortField}:${SortOrder}`;

const SORT_OPTIONS: readonly { value: PatientSortOption; label: string }[] = [
  { value: 'createdAt:desc', label: 'Newest first' },
  { value: 'createdAt:asc', label: 'Oldest first' },
  { value: 'name:asc', label: 'Name (A–Z)' },
  { value: 'name:desc', label: 'Name (Z–A)' },
  { value: 'age:asc', label: 'Age (Youngest)' },
  { value: 'age:desc', label: 'Age (Oldest)' },
] as const;

const ALL_VALUE = '__all__';

interface PatientFiltersProps {
  search: string;
  onSearchChange: (value: string) => void;
  condition: PatientCondition | '';
  onConditionChange: (value: PatientCondition | '') => void;
  gender: PatientGender | '';
  onGenderChange: (value: PatientGender | '') => void;
  doctorId: string;
  onDoctorChange: (value: string) => void;
  dateFrom: string;
  onDateFromChange: (value: string) => void;
  dateTo: string;
  onDateToChange: (value: string) => void;
  sortValue: PatientSortOption;
  onSortChange: (value: PatientSortOption) => void;
  doctors: Doctor[];
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function PatientFilters({
  search,
  onSearchChange,
  condition,
  onConditionChange,
  gender,
  onGenderChange,
  doctorId,
  onDoctorChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  sortValue,
  onSortChange,
  doctors,
  hasActiveFilters,
  onClearFilters,
}: PatientFiltersProps) {
  const conditionLabel =
    PATIENT_CONDITIONS.find((c) => c.value === condition)?.label ?? 'All conditions';
  const genderLabel = PATIENT_GENDERS.find((g) => g.value === gender)?.label ?? 'All genders';
  const doctorLabel = doctors.find((d) => d._id === doctorId)?.name ?? 'All doctors';
  const sortLabel = SORT_OPTIONS.find((opt) => opt.value === sortValue)?.label ?? 'Newest first';

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-4 shadow-2xs">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-5">
        <SearchInput
          value={search}
          onChange={onSearchChange}
          placeholder="Search patient name or phone..."
          ariaLabel="Search patients"
          className="md:col-span-2 lg:col-span-2"
        />

        <Select
          value={condition || ALL_VALUE}
          onValueChange={(val) =>
            onConditionChange(!val || val === ALL_VALUE ? '' : (val as PatientCondition))
          }
        >
          <SelectTrigger aria-label="Filter by condition" className="h-9 w-full">
            <SelectValue>{conditionLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All conditions</SelectItem>
            {PATIENT_CONDITIONS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={gender || ALL_VALUE}
          onValueChange={(val) =>
            onGenderChange(!val || val === ALL_VALUE ? '' : (val as PatientGender))
          }
        >
          <SelectTrigger aria-label="Filter by gender" className="h-9 w-full">
            <SelectValue>{genderLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All genders</SelectItem>
            {PATIENT_GENDERS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={doctorId || ALL_VALUE}
          onValueChange={(val) => onDoctorChange(!val || val === ALL_VALUE ? '' : val)}
        >
          <SelectTrigger aria-label="Filter by doctor" className="h-9 w-full">
            <SelectValue>{doctorLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>All doctors</SelectItem>
            {doctors.map((doc) => (
              <SelectItem key={doc._id} value={doc._id}>
                {doc.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5">
            <label htmlFor="patients-date-from" className="text-xs text-muted-foreground">
              From
            </label>
            <Input
              id="patients-date-from"
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(e) => onDateFromChange(e.target.value)}
              className="h-8 w-auto text-xs"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <label htmlFor="patients-date-to" className="text-xs text-muted-foreground">
              To
            </label>
            <Input
              id="patients-date-to"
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
              if (val) onSortChange(val as PatientSortOption);
            }}
          >
            <SelectTrigger size="sm" aria-label="Sort patients" className="h-8 w-41.25">
              <SelectValue>{sortLabel}</SelectValue>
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
