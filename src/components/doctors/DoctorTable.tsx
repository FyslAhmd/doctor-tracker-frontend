'use client';

import Link from 'next/link';
import { Building2, Eye, Mail, Pencil, Phone, Trash2, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDate, getPersonInitials } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Doctor } from '@/types/doctor';

interface DoctorTableProps {
  doctors: Doctor[];
  isFetching?: boolean;
  onEdit: (doctor: Doctor) => void;
  onDelete: (doctor: Doctor) => void;
}

export function DoctorTable({ doctors, isFetching, onEdit, onDelete }: DoctorTableProps) {
  return (
    <div className={cn('transition-opacity', isFetching ? 'opacity-65' : 'opacity-100')}>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="pl-4">Doctor</TableHead>
              <TableHead>Specialization</TableHead>
              <TableHead>Hospital</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="text-center">Patients</TableHead>
              <TableHead>Joined</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {doctors.map((doctor) => (
              <TableRow key={doctor._id}>
                <TableCell className="pl-4">
                  <Link href={`/doctors/${doctor._id}`} className="group flex items-center gap-3">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                        {getPersonInitials(doctor.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground group-hover:text-primary">
                        {doctor.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{doctor.email}</p>
                    </div>
                  </Link>
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="font-medium">
                    {doctor.specialization}
                  </Badge>
                </TableCell>
                <TableCell className="max-w-[180px] truncate text-sm text-foreground">
                  {doctor.hospital}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{doctor.phone}</TableCell>
                <TableCell className="text-center">
                  <Badge variant="outline" className="gap-1 font-semibold">
                    <Users className="h-3 w-3 text-primary" />
                    {doctor.patientCount}
                  </Badge>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(doctor.createdAt)}
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <Link
                      href={`/doctors/${doctor._id}`}
                      className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>View</span>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onEdit(doctor)}
                      aria-label={`Edit ${doctor.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(doctor)}
                      aria-label={`Delete ${doctor.name}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card List */}
      <div className="divide-y divide-border/70 md:hidden">
        {doctors.map((doctor) => (
          <div key={doctor._id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                    {getPersonInitials(doctor.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <Link
                    href={`/doctors/${doctor._id}`}
                    className="block truncate font-semibold text-foreground hover:text-primary"
                  >
                    {doctor.name}
                  </Link>
                  <Badge variant="secondary" className="mt-1 text-[11px]">
                    {doctor.specialization}
                  </Badge>
                </div>
              </div>
              <Badge variant="outline" className="shrink-0 gap-1 font-semibold">
                <Users className="h-3 w-3 text-primary" />
                {doctor.patientCount}
              </Badge>
            </div>

            <div className="space-y-1 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{doctor.hospital}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>{doctor.phone}</span>
              </p>
              <p className="flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{doctor.email}</span>
              </p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-muted-foreground">
                Joined {formatDate(doctor.createdAt)}
              </span>
              <div className="flex items-center gap-1.5">
                <Link
                  href={`/doctors/${doctor._id}`}
                  className={buttonVariants({ variant: 'outline', size: 'sm' })}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>View</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onEdit(doctor)}
                  aria-label={`Edit ${doctor.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onDelete(doctor)}
                  aria-label={`Delete ${doctor.name}`}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
