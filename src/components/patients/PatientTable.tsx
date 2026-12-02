'use client';

import { memo } from 'react';
import Link from 'next/link';
import { Pencil, Trash2 } from 'lucide-react';
import { ConditionBadge, GenderLabel } from '@/components/shared/StatusBadge';
import { formatDate, getPersonInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Patient } from '@/types/patient';

interface PatientTableProps {
  patients: Patient[];
  isFetching?: boolean;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

function PatientTableComponent({ patients, isFetching, onEdit, onDelete }: PatientTableProps) {
  return (
    <div className={cn('transition-opacity', isFetching ? 'opacity-65' : 'opacity-100')}>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead className="bg-muted">
            <tr className="h-14">
              <th className="px-5 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Patient
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Age / Gender
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Condition
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Assigned Doctor
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Contact
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Registered
              </th>
              <th className="px-5 text-right font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Actions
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
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-nunito text-xs font-bold text-primary">
                      {getPersonInitials(patient.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-nunito text-sm font-semibold text-foreground">
                        {patient.name}
                      </p>
                      {patient.notes ? (
                        <p className="max-w-52.5 truncate font-manrope text-xs text-muted-foreground">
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
                <td className="border-t border-border/70 px-4 py-4">
                  {patient.doctor ? (
                    <Link
                      href={`/doctors/${patient.doctor._id}`}
                      className="group inline-flex flex-col"
                    >
                      <span className="font-nunito text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                        {patient.doctor.name}
                      </span>
                      <span className="font-manrope text-xs text-muted-foreground">
                        {patient.doctor.specialization}
                      </span>
                    </Link>
                  ) : (
                    <span className="font-manrope text-xs text-muted-foreground">Unassigned</span>
                  )}
                </td>
                <td className="border-t border-border/70 px-4 py-4 font-manrope text-xs text-muted-foreground">
                  <p className="text-foreground">{patient.phone}</p>
                  {patient.email ? <p className="max-w-42.5 truncate">{patient.email}</p> : null}
                </td>
                <td className="border-t border-border/70 px-4 py-4 font-manrope text-xs text-muted-foreground">
                  {formatDate(patient.createdAt)}
                </td>
                <td className="border-t border-border/70 px-5 py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(patient)}
                      aria-label={`Edit ${patient.name}`}
                      title="Edit patient"
                      className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:bg-secondary hover:text-primary"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(patient)}
                      aria-label={`Delete ${patient.name}`}
                      title="Delete patient"
                      className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:border-[#fee2e2] hover:bg-[#fef2f2] hover:text-[#dc2626] dark:hover:bg-red-500/15 dark:hover:text-red-400"
                    >
                      <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-border md:hidden">
        {patients.map((patient) => (
          <article key={patient._id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-nunito text-xs font-bold text-primary">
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

            <dl className="grid gap-2.5 rounded-[14px] bg-muted p-3 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Assigned Doctor
                </dt>
                <dd className="mt-0.5 truncate font-manrope text-xs font-medium text-foreground">
                  {patient.doctor ? (
                    <Link href={`/doctors/${patient.doctor._id}`} className="hover:text-primary">
                      {patient.doctor.name}
                    </Link>
                  ) : (
                    'Unassigned'
                  )}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Phone
                </dt>
                <dd className="mt-0.5 font-manrope text-xs text-foreground">{patient.phone}</dd>
              </div>
            </dl>

            <div className="flex items-center justify-between pt-0.5">
              <span className="font-manrope text-xs text-muted-foreground">
                Registered {formatDate(patient.createdAt)}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEdit(patient)}
                  aria-label={`Edit ${patient.name}`}
                  className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground hover:border-primary hover:bg-secondary hover:text-primary"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(patient)}
                  aria-label={`Delete ${patient.name}`}
                  className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground hover:border-[#fee2e2] hover:bg-[#fef2f2] hover:text-[#dc2626]"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export const PatientTable = memo(PatientTableComponent);
