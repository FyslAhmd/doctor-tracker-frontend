'use client';

import { memo } from 'react';
import Link from 'next/link';
import { Eye, Pencil, Trash2, Users } from 'lucide-react';
import { formatDate, getPersonInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Doctor } from '@/types/doctor';

interface DoctorTableProps {
  doctors: Doctor[];
  isFetching?: boolean;
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

function DoctorTableComponent({ doctors, isFetching, onEdit, onDelete }: DoctorTableProps) {
  return (
    <div className={cn('transition-opacity', isFetching ? 'opacity-65' : 'opacity-100')}>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead className="bg-muted">
            <tr className="h-14">
              <th className="px-5 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Doctor
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Specialization
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Hospital
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Contact
              </th>
              <th className="px-4 text-center font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Patients
              </th>
              <th className="px-4 font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Joined
              </th>
              <th className="px-5 text-right font-nunito text-sm font-semibold tracking-[-0.176px] text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr
                key={doctor._id}
                className="border-b border-border transition-colors hover:bg-[#fbfdfc] dark:hover:bg-muted/35"
              >
                <td className="border-t border-border/70 px-5 py-4">
                  <Link href={`/doctors/${doctor._id}`} className="group flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-nunito text-xs font-bold text-primary">
                      {getPersonInitials(doctor.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-nunito text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                        {doctor.name}
                      </p>
                      <p className="truncate font-manrope text-xs text-muted-foreground">
                        {doctor.email}
                      </p>
                    </div>
                  </Link>
                </td>
                <td className="border-t border-border/70 px-4 py-4">
                  <span className="inline-flex rounded-full bg-secondary px-2.5 py-0.5 font-manrope text-xs font-semibold text-primary">
                    {doctor.specialization}
                  </span>
                </td>
                <td className="max-w-50 truncate border-t border-border/70 px-4 py-4 font-manrope text-sm text-foreground">
                  {doctor.hospital}
                </td>
                <td className="border-t border-border/70 px-4 py-4 font-manrope text-xs text-muted-foreground">
                  {doctor.phone}
                </td>
                <td className="border-t border-border/70 px-4 py-4 text-center">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f8f6] px-2.5 py-0.5 font-nunito text-xs font-bold text-foreground dark:bg-muted">
                    <Users className="size-3 text-primary" />
                    {doctor.patientCount}
                  </span>
                </td>
                <td className="border-t border-border/70 px-4 py-4 font-manrope text-xs text-muted-foreground">
                  {formatDate(doctor.createdAt)}
                </td>
                <td className="border-t border-border/70 px-5 py-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1.5">
                    <Link
                      href={`/doctors/${doctor._id}`}
                      aria-label={`View ${doctor.name}`}
                      title="View doctor details"
                      className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:bg-secondary hover:text-primary"
                    >
                      <Eye aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => onEdit(doctor)}
                      aria-label={`Edit ${doctor.name}`}
                      title="Edit doctor"
                      className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:bg-secondary hover:text-primary"
                    >
                      <Pencil aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(doctor)}
                      aria-label={`Delete ${doctor.name}`}
                      title="Delete doctor"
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

      {/* Mobile Cards */}
      <div className="divide-y divide-border md:hidden">
        {doctors.map((doctor) => (
          <article key={doctor._id} className="space-y-3.5 p-4">
            <div className="flex items-start justify-between gap-3">
              <Link href={`/doctors/${doctor._id}`} className="flex min-w-0 items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary font-nunito text-xs font-bold text-primary">
                  {getPersonInitials(doctor.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-nunito text-sm font-semibold text-foreground">
                    {doctor.name}
                  </p>
                  <span className="mt-1 inline-flex rounded-full bg-secondary px-2.5 py-0.5 font-manrope text-[11px] font-semibold text-primary">
                    {doctor.specialization}
                  </span>
                </div>
              </Link>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 font-nunito text-xs font-bold text-foreground">
                <Users className="size-3 text-primary" />
                {doctor.patientCount}
              </span>
            </div>

            <dl className="grid gap-2.5 rounded-[14px] bg-muted p-3 sm:grid-cols-2">
              <div className="min-w-0">
                <dt className="font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Hospital
                </dt>
                <dd className="mt-0.5 truncate font-manrope text-xs text-foreground">
                  {doctor.hospital}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Phone
                </dt>
                <dd className="mt-0.5 font-manrope text-xs text-foreground">{doctor.phone}</dd>
              </div>
              <div className="min-w-0 sm:col-span-2">
                <dt className="font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  Email
                </dt>
                <dd className="mt-0.5 truncate font-manrope text-xs text-foreground">
                  {doctor.email}
                </dd>
              </div>
            </dl>

            <div className="flex items-center justify-between pt-0.5">
              <span className="font-manrope text-xs text-muted-foreground">
                Joined {formatDate(doctor.createdAt)}
              </span>
              <div className="flex items-center gap-1.5">
                <Link
                  href={`/doctors/${doctor._id}`}
                  aria-label={`View ${doctor.name}`}
                  className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground hover:border-primary hover:bg-secondary hover:text-primary"
                >
                  <Eye className="size-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => onEdit(doctor)}
                  aria-label={`Edit ${doctor.name}`}
                  className="flex size-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground hover:border-primary hover:bg-secondary hover:text-primary"
                >
                  <Pencil className="size-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(doctor)}
                  aria-label={`Delete ${doctor.name}`}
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

export const DoctorTable = memo(DoctorTableComponent);
