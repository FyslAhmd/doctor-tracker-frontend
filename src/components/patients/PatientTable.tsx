'use client';

import Link from 'next/link';
import { Pencil, Phone, Stethoscope, Trash2 } from 'lucide-react';
import { ConditionBadge, GenderLabel } from '@/components/shared/StatusBadge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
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
import type { Patient } from '@/types/patient';

interface PatientTableProps {
  patients: Patient[];
  isFetching?: boolean;
  onEdit: (patient: Patient) => void;
  onDelete: (patient: Patient) => void;
}

export function PatientTable({ patients, isFetching, onEdit, onDelete }: PatientTableProps) {
  return (
    <div className={cn('transition-opacity', isFetching ? 'opacity-65' : 'opacity-100')}>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/40 hover:bg-muted/40">
              <TableHead className="pl-4">Patient</TableHead>
              <TableHead>Age / Gender</TableHead>
              <TableHead>Condition</TableHead>
              <TableHead>Assigned Doctor</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Registered</TableHead>
              <TableHead className="pr-4 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {patients.map((patient) => (
              <TableRow key={patient._id}>
                <TableCell className="pl-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
                        {getPersonInitials(patient.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{patient.name}</p>
                      {patient.notes ? (
                        <p className="max-w-[210px] truncate text-xs text-muted-foreground">
                          {patient.notes}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {patient.age} yrs · <GenderLabel gender={patient.gender} />
                </TableCell>
                <TableCell>
                  <ConditionBadge condition={patient.condition} />
                </TableCell>
                <TableCell>
                  {patient.doctor ? (
                    <Link
                      href={`/doctors/${patient.doctor._id}`}
                      className="group inline-flex flex-col"
                    >
                      <span className="text-sm font-medium text-foreground group-hover:text-primary">
                        {patient.doctor.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {patient.doctor.specialization}
                      </span>
                    </Link>
                  ) : (
                    <span className="text-xs text-muted-foreground">Unassigned</span>
                  )}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  <p>{patient.phone}</p>
                  {patient.email ? <p className="max-w-[170px] truncate">{patient.email}</p> : null}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {formatDate(patient.createdAt)}
                </TableCell>
                <TableCell className="pr-4 text-right">
                  <div className="inline-flex items-center justify-end gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(patient)}
                      aria-label={`Edit ${patient.name}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => onDelete(patient)}
                      aria-label={`Delete ${patient.name}`}
                      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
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
        {patients.map((patient) => (
          <div key={patient._id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar className="h-9 w-9 shrink-0">
                  <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
                    {getPersonInitials(patient.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{patient.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {patient.age} yrs · <GenderLabel gender={patient.gender} />
                  </p>
                </div>
              </div>
              <ConditionBadge condition={patient.condition} />
            </div>

            <div className="space-y-1 text-xs text-muted-foreground">
              {patient.doctor ? (
                <p className="flex items-center gap-1.5">
                  <Stethoscope className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <Link
                    href={`/doctors/${patient.doctor._id}`}
                    className="truncate font-medium text-foreground hover:text-primary"
                  >
                    {patient.doctor.name}
                  </Link>
                  <span>· {patient.doctor.specialization}</span>
                </p>
              ) : null}
              <p className="flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 shrink-0" />
                <span>{patient.phone}</span>
              </p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-muted-foreground">
                Registered {formatDate(patient.createdAt)}
              </span>
              <div className="flex items-center gap-1.5">
                <Button variant="outline" size="sm" onClick={() => onEdit(patient)}>
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onDelete(patient)}
                  aria-label={`Delete ${patient.name}`}
                  className="text-destructive hover:bg-destructive/10"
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
