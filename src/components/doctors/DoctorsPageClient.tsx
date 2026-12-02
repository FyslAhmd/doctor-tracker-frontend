'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Stethoscope } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PageHeader } from '@/components/layout/PageHeader';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/shared/Pagination';
import { TableSkeleton } from '@/components/shared/TableSkeleton';
import { useDebounce } from '@/hooks/useDebounce';
import { useDeleteDoctor, useDoctorFilterOptions, useDoctors } from '@/hooks/useDoctors';
import { getApiErrorMessage } from '@/lib/api';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';
import type { Doctor, DoctorSortField, SortOrder } from '@/types/doctor';
import { DoctorFilters, type DoctorSortOption } from './DoctorFilters';
import { DoctorFormDialog } from './DoctorFormDialog';
import { DoctorTable } from './DoctorTable';

const VALID_SORT_FIELDS: readonly DoctorSortField[] = ['createdAt', 'name', 'patientCount'];

function parsePositiveInt(raw: string | null, fallback: number): number {
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

export function DoctorsPageClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = parsePositiveInt(searchParams.get('page'), 1);
  const limit = Math.min(parsePositiveInt(searchParams.get('limit'), DEFAULT_PAGE_SIZE), 50);
  const urlSearch = searchParams.get('search') ?? '';
  const specialization = searchParams.get('specialization') ?? '';
  const hospital = searchParams.get('hospital') ?? '';
  const dateFrom = searchParams.get('dateFrom') ?? '';
  const dateTo = searchParams.get('dateTo') ?? '';
  const rawSortBy = searchParams.get('sortBy');
  const sortBy: DoctorSortField = VALID_SORT_FIELDS.includes(rawSortBy as DoctorSortField)
    ? (rawSortBy as DoctorSortField)
    : 'createdAt';
  const order: SortOrder = searchParams.get('order') === 'asc' ? 'asc' : 'desc';

  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  const [searchInput, setSearchInput] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }
  const debouncedSearch = useDebounce(searchInput, 350);

  const [formOpen, setFormOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
  const [deletingDoctor, setDeletingDoctor] = useState<Doctor | null>(null);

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

  const { data, isLoading, isFetching, isError, error, refetch } = useDoctors({
    page,
    limit,
    search: urlSearch || undefined,
    specialization: specialization || undefined,
    hospital: hospital || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    sortBy,
    order,
  });

  const { data: filterOptions } = useDoctorFilterOptions();
  const deleteDoctorMutation = useDeleteDoctor();

  const hasActiveFilters = Boolean(
    urlSearch ||
    specialization ||
    hospital ||
    dateFrom ||
    dateTo ||
    sortBy !== 'createdAt' ||
    order !== 'desc'
  );

  const handleClearFilters = useCallback(() => {
    setSearchInput('');
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const handleOpenCreate = useCallback(() => {
    setEditingDoctor(null);
    setFormOpen(true);
  }, []);

  const handleOpenEdit = useCallback((doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormOpen(true);
  }, []);

  const handleConfirmDelete = () => {
    if (!deletingDoctor) return;
    deleteDoctorMutation.mutate(deletingDoctor._id, {
      onSuccess: () => setDeletingDoctor(null),
    });
  };

  const doctors = data?.data ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctors"
        description="Manage registered physicians, filter by specialization or hospital, and view assigned patients."
        actions={
          <div className="flex items-center gap-2.5">
            {meta ? (
              <span className="hidden rounded-full bg-secondary px-3 py-1.5 font-manrope text-xs font-semibold text-primary sm:inline-flex">
                {meta.total} {meta.total === 1 ? 'doctor' : 'doctors'}
              </span>
            ) : null}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex h-10 items-center gap-1.5 rounded-[14px] border border-[#accbcb] bg-[#2c7b7d] px-4 font-manrope text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#236a6c]"
            >
              <Plus className="size-4" />
              <span>Add Doctor</span>
            </button>
          </div>
        }
      />

      <DoctorFilters
        search={searchInput}
        onSearchChange={setSearchInput}
        specialization={specialization}
        onSpecializationChange={(val) => updateUrlParams({ specialization: val, page: 1 })}
        hospital={hospital}
        onHospitalChange={(val) => updateUrlParams({ hospital: val, page: 1 })}
        dateFrom={dateFrom}
        onDateFromChange={(val) => updateUrlParams({ dateFrom: val, page: 1 })}
        dateTo={dateTo}
        onDateToChange={(val) => updateUrlParams({ dateTo: val, page: 1 })}
        sortValue={`${sortBy}:${order}` as DoctorSortOption}
        onSortChange={(val) => {
          const [nextSort, nextOrder] = val.split(':') as [DoctorSortField, SortOrder];
          updateUrlParams({ sortBy: nextSort, order: nextOrder, page: 1 });
        }}
        options={filterOptions}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
      />

      {isLoading ? (
        <TableSkeleton rows={6} columns={6} />
      ) : isError ? (
        <ErrorState
          title="Could not load doctors"
          message={getApiErrorMessage(error, 'Failed to load doctor records.')}
          onRetry={() => void refetch()}
        />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon={Stethoscope}
          title={hasActiveFilters ? 'No matching doctors found' : 'No doctors registered yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting or clearing your search and filter criteria.'
              : 'Get started by adding your first doctor to the directory.'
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
            ) : (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#2c7b7d] px-4 py-2 font-manrope text-xs font-semibold text-white transition-colors hover:bg-[#236a6c]"
              >
                <Plus className="size-4" />
                <span>Add Doctor</span>
              </button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_1.5px_rgba(0,0,0,0.08),0_1px_1px_rgba(0,0,0,0.05)]">
          <DoctorTable
            doctors={doctors}
            isFetching={isFetching}
            onEdit={handleOpenEdit}
            onDelete={setDeletingDoctor}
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

      <DoctorFormDialog open={formOpen} onOpenChange={setFormOpen} doctor={editingDoctor} />

      <ConfirmDialog
        open={Boolean(deletingDoctor)}
        onOpenChange={(open) => {
          if (!open) setDeletingDoctor(null);
        }}
        title="Delete doctor?"
        description={
          deletingDoctor
            ? `This will permanently remove ${deletingDoctor.name} and all ${deletingDoctor.patientCount} assigned patient record(s). This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Doctor"
        isLoading={deleteDoctorMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
