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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDebounce } from '@/hooks/useDebounce';
import { useDeleteDoctorPatient, useDoctorPatients } from '@/hooks/useDoctors';
import { getApiErrorMessage } from '@/lib/api';
import { DEFAULT_PAGE_SIZE, PATIENT_CONDITIONS } from '@/lib/constants';
import { formatDate } from '@/lib/format';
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
          <h2 id="doctor-patients-heading" className="text-lg font-semibold tracking-tight">
            Assigned Patients
          </h2>
          {meta ? (
            <Badge variant="secondary" className="text-xs">
              {meta.total}
            </Badge>
          ) : null}
        </div>

        <Button onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          <span>Add Patient</span>
        </Button>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 sm:flex-row sm:items-center">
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
          <SelectTrigger aria-label="Filter by condition" className="h-9 w-full sm:w-48">
            <SelectValue>{selectedConditionLabel}</SelectValue>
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

        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={handleClearFilters} className="h-9">
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Clear</span>
          </Button>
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
              <Button variant="outline" onClick={handleClearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button onClick={() => setAddOpen(true)}>
                <Plus className="h-4 w-4" />
                <span>Add Patient</span>
              </Button>
            )
          }
        />
      ) : (
        <div
          className={cn(
            'overflow-hidden rounded-xl border border-border bg-card shadow-2xs transition-opacity',
            isFetching ? 'opacity-65' : 'opacity-100'
          )}
        >
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableHead className="pl-4">Patient</TableHead>
                  <TableHead>Age / Gender</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="pr-4 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.map((patient) => (
                  <TableRow key={patient._id}>
                    <TableCell className="pl-4">
                      <div>
                        <p className="font-medium text-foreground">{patient.name}</p>
                        {patient.notes ? (
                          <p className="max-w-[260px] truncate text-xs text-muted-foreground">
                            {patient.notes}
                          </p>
                        ) : null}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {patient.age} yrs · <GenderLabel gender={patient.gender} />
                    </TableCell>
                    <TableCell>
                      <ConditionBadge condition={patient.condition} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      <p>{patient.phone}</p>
                      {patient.email ? <p className="truncate">{patient.email}</p> : null}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {formatDate(patient.createdAt)}
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeletingPatient(patient)}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Remove ${patient.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-border/70 md:hidden">
            {patients.map((patient) => (
              <div key={patient._id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">{patient.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {patient.age} yrs · <GenderLabel gender={patient.gender} />
                    </p>
                  </div>
                  <ConditionBadge condition={patient.condition} />
                </div>

                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Phone className="h-3.5 w-3.5 shrink-0" />
                  <span>{patient.phone}</span>
                </div>

                {patient.notes ? (
                  <p className="line-clamp-2 text-xs text-muted-foreground">{patient.notes}</p>
                ) : null}

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-muted-foreground">
                    Registered {formatDate(patient.createdAt)}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeletingPatient(patient)}
                    className="text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </Button>
                </div>
              </div>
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
