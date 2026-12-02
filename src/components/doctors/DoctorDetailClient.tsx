'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Building2, Calendar, Mail, Pencil, Phone, Users } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import { ErrorState } from '@/components/shared/ErrorState';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
        <Skeleton className="h-5 w-48" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    );
  }

  if (isError || !doctor) {
    return (
      <div className="space-y-4">
        <Link href="/doctors" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
          <ArrowLeft className="h-4 w-4" />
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
            <Link href="/doctors" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <ArrowLeft className="h-4 w-4" />
              <span>All Doctors</span>
            </Link>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4" />
              <span>Edit Profile</span>
            </Button>
          </div>
        }
      />

      <Card className="rounded-xl border-border shadow-2xs">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <Avatar className="h-14 w-14 shrink-0">
                <AvatarFallback className="bg-primary/15 text-base font-semibold text-primary">
                  {getPersonInitials(doctor.name)}
                </AvatarFallback>
              </Avatar>

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-semibold text-foreground">{doctor.name}</h2>
                  <Badge variant="secondary">{doctor.specialization}</Badge>
                </div>

                <div className="grid gap-x-6 gap-y-1.5 text-sm text-muted-foreground sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <Building2 className="h-4 w-4 shrink-0 text-primary" />
                    <span>{doctor.hospital}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4 shrink-0 text-primary" />
                    <span>{doctor.phone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{doctor.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0 text-primary" />
                    <span>Joined {formatDate(doctor.createdAt)}</span>
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border/80 bg-muted/40 px-4 py-3 sm:flex-col sm:items-end sm:gap-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Users className="h-4 w-4 text-primary" />
                <span>Total Patients</span>
              </div>
              <p className="text-2xl font-bold tracking-tight text-foreground">
                {doctor.patientCount}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <DoctorPatientsPanel doctorId={doctor._id} doctorName={doctor.name} />

      <DoctorFormDialog open={editOpen} onOpenChange={setEditOpen} doctor={doctor} />
    </div>
  );
}
