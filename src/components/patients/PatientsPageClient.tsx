'use client';

import { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/shared/Pagination';
import { TableSkeleton } from '@/components/shared/TableSkeleton';
import { useDebounce } from '@/hooks/useDebounce';
import { useDeletePatient, useDoctorSelectOptions, usePatients } from '@/hooks/usePatients';
import { getApiErrorMessage } from '@/lib/api';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';
import { PATIENT_CONDITION_VALUES, PATIENT_GENDER_VALUES } from '@/schemas/patient.schema';
import type { PatientCondition, PatientGender } from '@/types/api';
import type { SortOrder } from '@/types/doctor';
import type { Patient, PatientSortField } from '@/types/patient';
import { EditPatientDialog } from './EditPatientDialog';
import { PatientFilters, type PatientSortOption } from './PatientFilters';
import { PatientTable } from './PatientTable';

const VALID_SORT_FIELDS: readonly PatientSortField[] = ['createdAt', 'name', 'age'];

function parsePositiveInt(raw: string | null, fallback: number): number {
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function PatientsPageClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = parsePositiveInt(searchParams.get('page'), 1);
  const limit = Math.min(parsePositiveInt(searchParams.get('limit'), DEFAULT_PAGE_SIZE), 50);
  const urlSearch = searchParams.get('search') ?? '';

  const rawCondition = searchParams.get('condition') ?? '';
  const condition: PatientCondition | '' = PATIENT_CONDITION_VALUES.includes(
    rawCondition as PatientCondition
  )
    ? (rawCondition as PatientCondition)
    : '';

  const rawGender = searchParams.get('gender') ?? '';
  const gender: PatientGender | '' = PATIENT_GENDER_VALUES.includes(rawGender as PatientGender)
    ? (rawGender as PatientGender)
    : '';

  const doctorId = searchParams.get('doctor') ?? '';
  const dateFrom = searchParams.get('dateFrom') ?? '';
  const dateTo = searchParams.get('dateTo') ?? '';

  const rawSortBy = searchParams.get('sortBy');
  const sortBy: PatientSortField = VALID_SORT_FIELDS.includes(rawSortBy as PatientSortField)
    ? (rawSortBy as PatientSortField)
    : 'createdAt';
  const order: SortOrder = searchParams.get('order') === 'asc' ? 'asc' : 'desc';

  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [searchInput, setSearchInput] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }
  const debouncedSearch = useDebounce(searchInput, 350);

  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);

  const updateUrlParams = useCallback(
    (updates: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === '' || (key === 'page' && Number(value) === 1)) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      const queryString = next.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  useEffect(() => {
    if (debouncedSearch !== urlSearch) {
      updateUrlParams({ search: debouncedSearch || undefined, page: 1 });
    }
  }, [debouncedSearch, urlSearch, updateUrlParams]);

  const { data, isLoading, isFetching, isError, error, refetch } = usePatients({
    page,
    limit,
    search: urlSearch || undefined,
    condition: condition || undefined,
    gender: gender || undefined,
    doctor: doctorId || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    sortBy,
    order,
  });

  const { data: doctorOptions = [] } = useDoctorSelectOptions();
  const deleteMutation = useDeletePatient();

  const hasActiveFilters = Boolean(
    urlSearch ||
    condition ||
    gender ||
    doctorId ||
    dateFrom ||
    dateTo ||
    sortBy !== 'createdAt' ||
    order !== 'desc'
  );

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const handleConfirmDelete = () => {
    if (!deletingPatient) return;
    deleteMutation.mutate(deletingPatient._id, {
      onSuccess: () => setDeletingPatient(null),
    });
  };

  const patients = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Patients"
        description="Browse, filter, update, and reassign patients across all registered doctors."
        actions={
          meta ? (
            <span className="rounded-full bg-secondary px-3.5 py-1.5 font-manrope text-xs font-semibold text-primary">
              {meta.total} {meta.total === 1 ? 'patient' : 'patients'}
            </span>
          ) : null
        }
      />

      <PatientFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        condition={condition}
        onConditionChange={(val) => updateUrlParams({ condition: val, page: 1 })}
        gender={gender}
        onGenderChange={(val) => updateUrlParams({ gender: val, page: 1 })}
        doctorId={doctorId}
        onDoctorChange={(val) => updateUrlParams({ doctor: val, page: 1 })}
        dateFrom={dateFrom}
        onDateFromChange={(val) => updateUrlParams({ dateFrom: val, page: 1 })}
        dateTo={dateTo}
        onDateToChange={(val) => updateUrlParams({ dateTo: val, page: 1 })}
        sortValue={`${sortBy}:${order}` as PatientSortOption}
        onSortChange={(val) => {
          const [nextSort, nextOrder] = val.split(':') as [PatientSortField, SortOrder];
          updateUrlParams({ sortBy: nextSort, order: nextOrder, page: 1 });
        }}
        doctors={doctorOptions}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      {isLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : isError ? (
        <ErrorState
          title="Could not load patients"
          message={getApiErrorMessage(error, 'Failed to load patient records.')}
          onRetry={() => void refetch()}
        />
      ) : patients.length === 0 ? (
        <EmptyState
          icon={Users}
          title={hasActiveFilters ? 'No matching patients found' : 'No patients registered yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting or clearing your search and filter criteria.'
              : 'Add patients from any doctor profile page to see them listed here.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-[14px] border border-border bg-card px-4 py-2 font-manrope text-xs font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_1.5px_rgba(0,0,0,0.08),0_1px_1px_rgba(0,0,0,0.05)]">
          <PatientTable
            patients={patients}
            isFetching={isFetching}
            onEdit={setEditingPatient}
            onDelete={setDeletingPatient}
          />
          {meta ? (
            <Pagination
              meta={meta}
              isFetching={isFetching}
              onPageChange={(nextPage) => updateUrlParams({ page: nextPage })}
              onLimitChange={(nextLimit) => updateUrlParams({ limit: nextLimit, page: 1 })}
            />
          ) : null}
        </div>
      )}

      <EditPatientDialog
        open={Boolean(editingPatient)}
        onOpenChange={(open) => {
          if (!open) setEditingPatient(null);
        }}
        patient={editingPatient}
        doctors={doctorOptions}
      />

      <ConfirmDialog
        open={Boolean(deletingPatient)}
        onOpenChange={(open) => {
          if (!open) setDeletingPatient(null);
        }}
        title="Delete patient?"
        description={
          deletingPatient
            ? `Are you sure you want to permanently delete ${deletingPatient.name}'s patient record? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Patient"
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
