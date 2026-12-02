'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, UserPlus } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

const INPUT_CLASS =
  'mt-1.5 h-11 w-full rounded-xl border border-input bg-[#fafafa] px-3.5 font-manrope text-sm text-foreground outline-none transition placeholder:text-muted-foreground/65 focus:border-[#5e9999] focus:bg-card aria-invalid:border-[#ff6f61] disabled:opacity-60 dark:bg-muted/70';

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
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border-0 bg-card p-6 text-foreground shadow-[0_20px_30px_rgba(0,0,0,0.12)] sm:max-w-lg">
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#e9f3f2] text-[#27898a] dark:bg-teal-500/15 dark:text-teal-300">
            <UserPlus className="size-5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <DialogTitle className="font-nunito text-xl font-bold leading-7 text-foreground">
              Add Patient
            </DialogTitle>
            <DialogDescription className="mt-0.5 font-manrope text-sm text-muted-foreground">
              Register a new patient under{' '}
              <span className="font-semibold text-foreground">{doctorName}</span>.
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 space-y-4" noValidate>
          <label
            htmlFor="patient-name"
            className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
          >
            Patient Full Name <span className="text-[#ff6f61]">*</span>
            <input
              id="patient-name"
              placeholder="Karim Ahmed"
              aria-invalid={Boolean(errors.name)}
              disabled={createMutation.isPending}
              className={INPUT_CLASS}
              {...register('name')}
            />
            {errors.name ? (
              <span
                role="alert"
                className="mt-1 block text-xs font-medium text-[#c94f45] dark:text-red-400"
              >
                {errors.name.message}
              </span>
            ) : null}
          </label>

          <div className="grid gap-4 sm:grid-cols-3">
            <label
              htmlFor="patient-age"
              className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
            >
              Age <span className="text-[#ff6f61]">*</span>
              <input
                id="patient-age"
                type="number"
                min={0}
                max={120}
                aria-invalid={Boolean(errors.age)}
                disabled={createMutation.isPending}
                className={INPUT_CLASS}
                {...register('age', { valueAsNumber: true })}
              />
              {errors.age ? (
                <span
                  role="alert"
                  className="mt-1 block text-xs font-medium text-[#c94f45] dark:text-red-400"
                >
                  {errors.age.message}
                </span>
              ) : null}
            </label>

            <div className="space-y-1.5">
              <label
                htmlFor="patient-gender"
                className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
              >
                Gender <span className="text-[#ff6f61]">*</span>
              </label>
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
                      <SelectTrigger
                        id="patient-gender"
                        className="h-11 w-full rounded-xl border-input bg-[#fafafa] dark:bg-muted/70"
                      >
                        <SelectValue>{selectedLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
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
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="patient-condition"
                className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
              >
                Condition <span className="text-[#ff6f61]">*</span>
              </label>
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
                      <SelectTrigger
                        id="patient-condition"
                        className="h-11 w-full rounded-xl border-input bg-[#fafafa] dark:bg-muted/70"
                      >
                        <SelectValue>{selectedLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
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
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label
              htmlFor="patient-phone"
              className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
            >
              Phone Number <span className="text-[#ff6f61]">*</span>
              <input
                id="patient-phone"
                type="tel"
                placeholder="+880 1811-000000"
                aria-invalid={Boolean(errors.phone)}
                disabled={createMutation.isPending}
                className={INPUT_CLASS}
                {...register('phone')}
              />
              {errors.phone ? (
                <span
                  role="alert"
                  className="mt-1 block text-xs font-medium text-[#c94f45] dark:text-red-400"
                >
                  {errors.phone.message}
                </span>
              ) : null}
            </label>

            <label
              htmlFor="patient-email"
              className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
            >
              Email <span className="text-xs font-normal text-muted-foreground">(optional)</span>
              <input
                id="patient-email"
                type="email"
                placeholder="patient@example.com"
                aria-invalid={Boolean(errors.email)}
                disabled={createMutation.isPending}
                className={INPUT_CLASS}
                {...register('email')}
              />
              {errors.email ? (
                <span
                  role="alert"
                  className="mt-1 block text-xs font-medium text-[#c94f45] dark:text-red-400"
                >
                  {errors.email.message}
                </span>
              ) : null}
            </label>
          </div>

          <label
            htmlFor="patient-notes"
            className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
          >
            Clinical Notes{' '}
            <span className="text-xs font-normal text-muted-foreground">(optional)</span>
            <textarea
              id="patient-notes"
              rows={3}
              placeholder="Symptoms, medications, follow-up instructions..."
              aria-invalid={Boolean(errors.notes)}
              disabled={createMutation.isPending}
              className="mt-1.5 w-full rounded-xl border border-input bg-[#fafafa] px-3.5 py-2.5 font-manrope text-sm text-foreground outline-none transition placeholder:text-muted-foreground/65 focus:border-[#5e9999] focus:bg-card aria-invalid:border-[#ff6f61] disabled:opacity-60 dark:bg-muted/70"
              {...register('notes')}
            />
            {errors.notes ? (
              <span
                role="alert"
                className="mt-1 block text-xs font-medium text-[#c94f45] dark:text-red-400"
              >
                {errors.notes.message}
              </span>
            ) : null}
          </label>

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
              className="w-full rounded-[14px] border border-border bg-card px-5 py-2.5 font-manrope text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] border border-[#accbcb] bg-[#2c7b7d] px-5 py-2.5 font-manrope text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#236a6c] disabled:opacity-60 sm:w-auto"
            >
              {createMutation.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
              <span>{createMutation.isPending ? 'Adding...' : 'Add Patient'}</span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
