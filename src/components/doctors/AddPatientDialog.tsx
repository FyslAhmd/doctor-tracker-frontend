'use client';

import { useEffect } from 'react';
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
import { useCreateDoctorPatient } from '@/hooks/useDoctors';
import { PATIENT_CONDITIONS, PATIENT_GENDERS } from '@/lib/constants';
import { createPatientSchema, type CreatePatientFormValues } from '@/schemas/patient.schema';

interface AddPatientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctorId: string;
  doctorName: string;
}

const DEFAULT_VALUES: CreatePatientFormValues = {
  name: '',
  age: 30,
  gender: 'male',
  phone: '',
  email: '',
  condition: 'other',
  notes: '',
};

export function AddPatientDialog({
  open,
  onOpenChange,
  doctorId,
  doctorName,
}: AddPatientDialogProps) {
  const createMutation = useCreateDoctorPatient(doctorId);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreatePatientFormValues>({
    resolver: zodResolver(createPatientSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (open) {
      reset(DEFAULT_VALUES);
    }
  }, [open, reset]);

  const onSubmit = (values: CreatePatientFormValues) => {
    createMutation.mutate(values, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Patient</DialogTitle>
          <DialogDescription>
            Register a new patient under{' '}
            <span className="font-medium text-foreground">{doctorName}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="patient-name">Patient full name</Label>
            <Input
              id="patient-name"
              placeholder="Karim Ahmed"
              aria-invalid={Boolean(errors.name)}
              disabled={createMutation.isPending}
              {...register('name')}
            />
            {errors.name ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="patient-age">Age</Label>
              <Input
                id="patient-age"
                type="number"
                min={0}
                max={120}
                aria-invalid={Boolean(errors.age)}
                disabled={createMutation.isPending}
                {...register('age', { valueAsNumber: true })}
              />
              {errors.age ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.age.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-gender">Gender</Label>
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
                      disabled={createMutation.isPending}
                    >
                      <SelectTrigger id="patient-gender" className="h-9 w-full">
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
              <Label htmlFor="patient-condition">Condition</Label>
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
                      disabled={createMutation.isPending}
                    >
                      <SelectTrigger id="patient-condition" className="h-9 w-full">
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
              <Label htmlFor="patient-phone">Phone number</Label>
              <Input
                id="patient-phone"
                type="tel"
                placeholder="+880 1811-000000"
                aria-invalid={Boolean(errors.phone)}
                disabled={createMutation.isPending}
                {...register('phone')}
              />
              {errors.phone ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="patient-email">
                Email <span className="text-xs font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input
                id="patient-email"
                type="email"
                placeholder="patient@example.com"
                aria-invalid={Boolean(errors.email)}
                disabled={createMutation.isPending}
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
            <Label htmlFor="patient-notes">
              Clinical notes{' '}
              <span className="text-xs font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="patient-notes"
              rows={3}
              placeholder="Symptoms, medications, follow-up instructions..."
              aria-invalid={Boolean(errors.notes)}
              disabled={createMutation.isPending}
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
              disabled={createMutation.isPending}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Adding...</span>
                </>
              ) : (
                'Add Patient'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
