'use client';

import { useState } from 'react';
import { Phone, Plus, RotateCcw, Trash2, Users } from 'lucide-react';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { Pagination } from '@/components/shared/Pagination';
import { SearchInput } from '@/components/shared/SearchInput';
import { ConditionBadge, GenderLabel } from '@/components/shared/StatusBadge';
import { TableSkeleton } from '@/components/shared/TableSkeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDebounce } from '@/hooks/useDebounce';
import { useDeleteDoctorPatient, useDoctorPatients } from '@/hooks/useDoctors';
import { getApiErrorMessage } from '@/lib/api';
import { DEFAULT_PAGE_SIZE, PATIENT_CONDITIONS } from '@/lib/constants';
import { formatDate, getPersonInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { PatientCondition } from '@/types/api';
import type { Patient } from '@/types/patient';
import { AddPatientDialog } from './AddPatientDialog';

interface DoctorPatientsPanelProps {
  doctorId: string;
  doctorName: string;
}

const ALL_VALUE = '__all__';

export function DoctorPatientsPanel({ doctorId, doctorName }: DoctorPatientsPanelProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(DEFAULT_PAGE_SIZE);
  const [searchInput, setSearchInput] = useState('');
  const [condition, setCondition] = useState<PatientCondition | ''>('');
  const [addOpen, setAddOpen] = useState(false);
  const [deletingPatient, setDeletingPatient] = useState<Patient | null>(null);

  const debouncedSearch = useDebounce(searchInput, 350);

  const { data, isLoading, isFetching, isError, error, refetch } = useDoctorPatients(doctorId, {
    page,
    limit,
    search: debouncedSearch || undefined,
    condition: condition || undefined,
  });

  const deleteMutation = useDeleteDoctorPatient(doctorId);

  const patients = data?.data ?? [];
  const meta = data?.meta;
  const hasFilters = Boolean(searchInput || condition);

  const handleClearFilters = () => {
    setSearchInput('');
    setCondition('');
    setPage(1);
  };

  const handleConfirmDelete = () => {
    if (!deletingPatient) return;
    deleteMutation.mutate(deletingPatient._id, {
      onSuccess: () => setDeletingPatient(null),
    });
  };

  const selectedConditionLabel =
    PATIENT_CONDITIONS.find((c) => c.value === condition)?.label ?? 'All conditions';

  return (
    <section aria-labelledby="doctor-patients-heading" className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <h2
            id="doctor-patients-heading"
            className="font-nunito text-xl font-semibold tracking-tight text-foreground"
          >
            Assigned Patients
          </h2>
          {meta ? (
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-manrope text-xs font-semibold text-primary">
              {meta.total}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex h-10 items-center gap-1.5 self-start rounded-[14px] border border-[#accbcb] bg-[#2c7b7d] px-4 font-manrope text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#236a6c] sm:self-auto"
        >
          <Plus className="size-4" />
          <span>Add Patient</span>
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-3.5 shadow-[0_4px_6px_rgba(0,0,0,0.05)] sm:flex-row sm:items-center">
        <SearchInput
          value={searchInput}
          onChange={(val) => {
            setSearchInput(val);
            setPage(1);
          }}
          placeholder="Search patient name or phone..."
          ariaLabel="Search doctor's patients"
          className="flex-1"
        />

        <Select
          value={condition || ALL_VALUE}
          onValueChange={(val) => {
            setCondition(!val || val === ALL_VALUE ? '' : (val as PatientCondition));
            setPage(1);
          }}
        >
          <SelectTrigger
            aria-label="Filter by condition"
            className="h-10 w-full rounded-[14px] border-border bg-muted px-3 font-manrope text-[13px] sm:w-48"
          >
            <SelectValue>{selectedConditionLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value={ALL_VALUE}>All conditions</SelectItem>
            {PATIENT_CONDITIONS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters ? (
          <button
            type="button"
            onClick={handleClearFilters}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[12px] border border-border bg-card px-3 font-manrope text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <RotateCcw className="size-3.5" />
            <span>Clear</span>
          </button>
        ) : null}
      </div>

      {isLoading ? (
        <TableSkeleton rows={5} columns={5} />
      ) : isError ? (
        <ErrorState
          title="Could not load patients"
          message={getApiErrorMessage(error, 'Failed to fetch patients for this doctor.')}
          onRetry={() => void refetch()}
        />
      ) : patients.length === 0 ? (
        <EmptyState
          icon={Users}
          title={hasFilters ? 'No matching patients' : 'No patients assigned yet'}
          description={
            hasFilters
              ? 'Try clearing your search or condition filter.'
              : `Add the first patient under ${doctorName} to begin tracking their care.`
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="rounded-[14px] border border-border bg-card px-4 py-2 font-manrope text-xs font-semibold text-foreground hover:bg-muted"
              >
                Clear filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-[14px] bg-[#2c7b7d] px-4 py-2 font-manrope text-xs font-semibold text-white hover:bg-[#236a6c]"
              >
                <Plus className="size-4" />
                <span>Add Patient</span>
              </button>
            )
          }
        />
      ) : (
        <div
          className={cn(
            'overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_1.5px_rgba(0,0,0,0.08)] transition-opacity',
            isFetching ? 'opacity-65' : 'opacity-100'
          )}
        >
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-separate border-spacing-0 text-left">
              <thead className="bg-muted">
                <tr className="h-14">
                  <th className="px-5 font-nunito text-sm font-semibold text-muted-foreground">
                    Patient
                  </th>
                  <th className="px-4 font-nunito text-sm font-semibold text-muted-foreground">
                    Age / Gender
                  </th>
                  <th className="px-4 font-nunito text-sm font-semibold text-muted-foreground">
                    Condition
                  </th>
                  <th className="px-4 font-nunito text-sm font-semibold text-muted-foreground">
                    Contact
                  </th>
                  <th className="px-4 font-nunito text-sm font-semibold text-muted-foreground">
                    Registered
                  </th>
                  <th className="px-5 text-right font-nunito text-sm font-semibold text-muted-foreground">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody>
                {patients.map((patient) => (
                  <tr
                    key={patient._id}
                    className="transition-colors hover:bg-[#fbfdfc] dark:hover:bg-muted/35"
                  >
                    <td className="border-t border-border/70 px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-nunito text-xs font-bold text-primary">
                          {getPersonInitials(patient.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-nunito text-sm font-semibold text-foreground">
                            {patient.name}
                          </p>
                          {patient.notes ? (
                            <p className="max-w-65 truncate font-manrope text-xs text-muted-foreground">
                              {patient.notes}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </td>
                    <td className="border-t border-border/70 px-4 py-4 font-manrope text-sm text-muted-foreground">
                      {patient.age} yrs · <GenderLabel gender={patient.gender} />
                    </td>
                    <td className="border-t border-border/70 px-4 py-4">
                      <ConditionBadge condition={patient.condition} />
                    </td>
                    <td className="border-t border-border/70 px-4 py-4 font-manrope text-xs text-muted-foreground">
                      <p className="text-foreground">{patient.phone}</p>
                      {patient.email ? <p className="truncate">{patient.email}</p> : null}
                    </td>
                    <td className="border-t border-border/70 px-4 py-4 font-manrope text-xs text-muted-foreground">
                      {formatDate(patient.createdAt)}
                    </td>
                    <td className="border-t border-border/70 px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDeletingPatient(patient)}
                        aria-label={`Remove ${patient.name}`}
                        title="Remove patient"
                        className="inline-flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:border-[#fee2e2] hover:bg-[#fef2f2] hover:text-[#dc2626] dark:hover:bg-red-500/15 dark:hover:text-red-400"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-border md:hidden">
            {patients.map((patient) => (
              <article key={patient._id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary font-nunito text-xs font-bold text-primary">
                      {getPersonInitials(patient.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-nunito text-sm font-semibold text-foreground">
                        {patient.name}
                      </p>
                      <p className="font-manrope text-xs text-muted-foreground">
                        {patient.age} yrs · <GenderLabel gender={patient.gender} />
                      </p>
                    </div>
                  </div>
                  <ConditionBadge condition={patient.condition} />
                </div>

                <div className="rounded-[12px] bg-muted px-3 py-2 text-xs text-muted-foreground">
                  <p className="flex items-center gap-1.5 text-foreground">
                    <Phone className="size-3.5 shrink-0 text-primary" />
                    <span>{patient.phone}</span>
                  </p>
                  {patient.notes ? <p className="mt-1 line-clamp-2">{patient.notes}</p> : null}
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <span className="font-manrope text-xs text-muted-foreground">
                    Registered {formatDate(patient.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setDeletingPatient(patient)}
                    aria-label={`Remove ${patient.name}`}
                    className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-[#dc2626] hover:bg-[#fef2f2]"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {meta ? (
            <Pagination
              meta={meta}
              isFetching={isFetching}
              onPageChange={setPage}
              onLimitChange={(nextLimit) => {
                setLimit(nextLimit);
                setPage(1);
              }}
            />
          ) : null}
        </div>
      )}

      <AddPatientDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        doctorId={doctorId}
        doctorName={doctorName}
      />

      <ConfirmDialog
        open={Boolean(deletingPatient)}
        onOpenChange={(open) => {
          if (!open) setDeletingPatient(null);
        }}
        title="Remove patient?"
        description={
          deletingPatient
            ? `Are you sure you want to remove ${deletingPatient.name} from ${doctorName}'s patient list? This will permanently delete the patient record.`
            : ''
        }
        confirmLabel="Remove Patient"
        isLoading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
