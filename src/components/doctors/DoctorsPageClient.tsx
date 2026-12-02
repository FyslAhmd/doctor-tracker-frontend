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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

  // Read URL-synced state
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

  // Modals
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

  // Push debounced search into URL (resetting to page 1)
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

  const handleOpenCreate = () => {
    setEditingDoctor(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (doctor: Doctor) => {
    setEditingDoctor(doctor);
    setFormOpen(true);
  };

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
              <Badge variant="secondary" className="hidden h-8 px-3 text-xs sm:inline-flex">
                {meta.total} {meta.total === 1 ? 'doctor' : 'doctors'}
              </Badge>
            ) : null}
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" />
              <span>Add Doctor</span>
            </Button>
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
              <Button variant="outline" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button onClick={handleOpenCreate}>
                <Plus className="h-4 w-4" />
                <span>Add Doctor</span>
              </Button>
            )
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-2xs">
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
