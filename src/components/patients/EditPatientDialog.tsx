'use client';

import { useEffect, useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useUpdatePatient } from '@/hooks/usePatients';
import { PATIENT_CONDITIONS, PATIENT_GENDERS } from '@/lib/constants';
import { editPatientSchema, type EditPatientFormValues } from '@/schemas/patient.schema';
import type { Doctor } from '@/types/doctor';
import type { Patient } from '@/types/patient';

interface EditPatientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: Patient | null;
  doctors: Doctor[];
}

export function EditPatientDialog({
  open,
  onOpenChange,
  patient,
  doctors,
}: EditPatientDialogProps) {
  const updateMutation = useUpdatePatient();

  const doctorOptions = useMemo(() => {
    const map = new Map<string, { id: string; label: string }>();
    for (const doc of doctors) {
      map.set(doc._id, {
        id: doc._id,
        label: `${doc.name} (${doc.specialization})`,
      });
    }
    if (patient?.doctor && !map.has(patient.doctor._id)) {
      map.set(patient.doctor._id, {
        id: patient.doctor._id,
        label: `${patient.doctor.name} (${patient.doctor.specialization})`,
      });
    }
    return Array.from(map.values());
  }, [doctors, patient]);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditPatientFormValues>({
    resolver: zodResolver(editPatientSchema),
    defaultValues: {
      name: '',
      age: 30,
      gender: 'male',
      phone: '',
      email: '',
      condition: 'other',
      notes: '',
      doctor: '',
    },
  });

  useEffect(() => {
    if (open && patient) {
      reset({
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        phone: patient.phone,
        email: patient.email ?? '',
        condition: patient.condition,
        notes: patient.notes ?? '',
        doctor: patient.doctor?._id ?? '',
      });
    }
  }, [open, patient, reset]);

  const onSubmit = (values: EditPatientFormValues) => {
    if (!patient) return;
    updateMutation.mutate(
      { id: patient._id, values },
      {
        onSuccess: () => onOpenChange(false),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Patient</DialogTitle>
          <DialogDescription>
            Update clinical details or reassign this patient to another doctor.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="edit-patient-name">Patient full name</Label>
            <Input
              id="edit-patient-name"
              aria-invalid={Boolean(errors.name)}
              disabled={updateMutation.isPending}
              {...register('name')}
            />
            {errors.name ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-patient-doctor">Assigned doctor</Label>
            <Controller
              control={control}
              name="doctor"
              render={({ field }) => {
                const selectedLabel =
                  doctorOptions.find((d) => d.id === field.value)?.label ?? 'Select a doctor';
                return (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      if (val) field.onChange(val);
                    }}
                    disabled={updateMutation.isPending}
                  >
                    <SelectTrigger id="edit-patient-doctor" className="h-9 w-full">
                      <SelectValue>{selectedLabel}</SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {doctorOptions.map((doc) => (
                        <SelectItem key={doc.id} value={doc.id}>
                          {doc.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                );
              }}
            />
            {errors.doctor ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.doctor.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="edit-patient-age">Age</Label>
              <Input
                id="edit-patient-age"
                type="number"
                min={0}
                max={120}
                aria-invalid={Boolean(errors.age)}
                disabled={updateMutation.isPending}
                {...register('age', { valueAsNumber: true })}
              />
              {errors.age ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.age.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-patient-gender">Gender</Label>
              <Controller
                control={control}
                name="gender"
                render={({ field }) => {
                  const selectedLabel =
                    PATIENT_GENDERS.find((g) => g.value === field.value)?.label ?? 'Select';
                  return (
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        if (val) field.onChange(val);
                      }}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="edit-patient-gender" className="h-9 w-full">
                        <SelectValue>{selectedLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {PATIENT_GENDERS.map((g) => (
                          <SelectItem key={g.value} value={g.value}>
                            {g.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
              {errors.gender ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.gender.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-patient-condition">Condition</Label>
              <Controller
                control={control}
                name="condition"
                render={({ field }) => {
                  const selectedLabel =
                    PATIENT_CONDITIONS.find((c) => c.value === field.value)?.label ?? 'Select';
                  return (
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        if (val) field.onChange(val);
                      }}
                      disabled={updateMutation.isPending}
                    >
                      <SelectTrigger id="edit-patient-condition" className="h-9 w-full">
                        <SelectValue>{selectedLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {PATIENT_CONDITIONS.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  );
                }}
              />
              {errors.condition ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.condition.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-patient-phone">Phone number</Label>
              <Input
                id="edit-patient-phone"
                type="tel"
                aria-invalid={Boolean(errors.phone)}
                disabled={updateMutation.isPending}
                {...register('phone')}
              />
              {errors.phone ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="edit-patient-email">
                Email <span className="text-xs font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="edit-patient-email"
                type="email"
                aria-invalid={Boolean(errors.email)}
                disabled={updateMutation.isPending}
                {...register('email')}
              />
              {errors.email ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-patient-notes">
              Clinical notes{' '}
              <span className="text-xs font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="edit-patient-notes"
              rows={3}
              aria-invalid={Boolean(errors.notes)}
              disabled={updateMutation.isPending}
              {...register('notes')}
            />
            {errors.notes ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.notes.message}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={updateMutation.isPending}>
              {updateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                'Save changes'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
