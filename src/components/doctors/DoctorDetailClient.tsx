'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, Calendar, Mail, Pencil, Phone, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { Skeleton } from '@/components/ui/skeleton';
import { useDoctor } from '@/hooks/useDoctors';
import { getApiErrorMessage } from '@/lib/api';
import { formatDate, getPersonInitials } from '@/lib/format';
import { DoctorFormDialog } from './DoctorFormDialog';
import { DoctorPatientsPanel } from './DoctorPatientsPanel';

interface DoctorDetailClientProps {
  doctorId: string;
}

export function DoctorDetailClient({ doctorId }: DoctorDetailClientProps) {
  const { data: doctor, isLoading, isError, error, refetch } = useDoctor(doctorId);
  const [editOpen, setEditOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-5 w-48 rounded-lg" />
        <Skeleton className="h-48 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    );
  }

  if (isError || !doctor) {
    return (
      <div className="space-y-5">
        <Link
          href="/doctors"
          className="inline-flex items-center gap-1.5 font-manrope text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          <span>Back to Doctors</span>
        </Link>
        <ErrorState
          title="Doctor not found"
          message={getApiErrorMessage(error, 'We could not load this doctor profile.')}
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={doctor.name}
        description={`${doctor.specialization} · ${doctor.hospital}`}
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Doctors', href: '/doctors' },
          { label: doctor.name },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/doctors"
              className="inline-flex h-9.5 items-center gap-1.5 rounded-[12px] border border-border bg-card px-3.5 font-manrope text-xs font-semibold text-muted-foreground shadow-2xs transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" />
              <span>All Doctors</span>
            </Link>
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="inline-flex h-9.5 items-center gap-1.5 rounded-[12px] border border-border bg-card px-3.5 font-manrope text-xs font-semibold text-foreground shadow-2xs transition-colors hover:border-primary hover:bg-secondary hover:text-primary"
            >
              <Pencil className="size-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>
        }
      />

      <section className="rounded-2xl border border-border bg-card p-5 shadow-[0_4px_6px_rgba(0,0,0,0.06)] sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <span className="flex size-15 shrink-0 items-center justify-center rounded-full bg-secondary font-nunito text-lg font-bold text-primary">
              {getPersonInitials(doctor.name)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-nunito text-xl font-bold text-foreground">{doctor.name}</h2>
                <span className="inline-flex rounded-full bg-secondary px-3 py-0.5 font-manrope text-xs font-semibold text-primary">
                  {doctor.specialization}
                </span>
              </div>
              <p className="mt-0.5 font-manrope text-sm text-muted-foreground">{doctor.hospital}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl bg-[#e9f3f2] px-5 py-3.5 dark:bg-teal-500/15">
            <span className="flex size-10 items-center justify-center rounded-xl bg-card text-primary shadow-2xs">
              <Users className="size-5" />
            </span>
            <div>
              <p className="font-nunito text-2xl font-bold leading-7 text-foreground">
                {doctor.patientCount}
              </p>
              <p className="font-manrope text-xs font-medium text-[#27898a] dark:text-teal-300">
                Assigned Patients
              </p>
            </div>
          </div>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-[14px] bg-muted p-3.5">
            <dt className="flex items-center gap-1.5 font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <Building2 className="size-3.5 text-primary" />
              Hospital
            </dt>
            <dd className="mt-1 truncate font-manrope text-sm font-medium text-foreground">
              {doctor.hospital}
            </dd>
          </div>
          <div className="rounded-[14px] bg-muted p-3.5">
            <dt className="flex items-center gap-1.5 font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <Phone className="size-3.5 text-primary" />
              Phone
            </dt>
            <dd className="mt-1 font-manrope text-sm font-medium text-foreground">
              {doctor.phone}
            </dd>
          </div>
          <div className="rounded-[14px] bg-muted p-3.5">
            <dt className="flex items-center gap-1.5 font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <Mail className="size-3.5 text-primary" />
              Email
            </dt>
            <dd className="mt-1 truncate font-manrope text-sm font-medium text-foreground">
              {doctor.email}
            </dd>
          </div>
          <div className="rounded-[14px] bg-muted p-3.5">
            <dt className="flex items-center gap-1.5 font-manrope text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              <Calendar className="size-3.5 text-primary" />
              Joined
            </dt>
            <dd className="mt-1 font-manrope text-sm font-medium text-foreground">
              {formatDate(doctor.createdAt)}
            </dd>
          </div>
        </dl>
      </section>

      <DoctorPatientsPanel doctorId={doctor._id} doctorName={doctor.name} />

      <DoctorFormDialog open={editOpen} onOpenChange={setEditOpen} doctor={doctor} />
    </div>
  );
}
