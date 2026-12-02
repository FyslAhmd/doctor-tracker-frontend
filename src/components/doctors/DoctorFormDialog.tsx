'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Stethoscope } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useCreateDoctor, useUpdateDoctor } from '@/hooks/useDoctors';
import { doctorFormSchema, type DoctorFormValues } from '@/schemas/doctor.schema';
import type { Doctor } from '@/types/doctor';

interface DoctorFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doctor?: Doctor | null;
}

const EMPTY_VALUES: DoctorFormValues = {
  name: '',
  specialization: '',
  hospital: '',
  phone: '',
  email: '',
};

const INPUT_CLASS =
  'mt-1.5 h-11 w-full rounded-xl border border-input bg-[#fafafa] px-3.5 font-manrope text-sm text-foreground outline-none transition placeholder:text-muted-foreground/65 focus:border-[#5e9999] focus:bg-card aria-invalid:border-[#ff6f61] disabled:opacity-60 dark:bg-muted/70';

export function DoctorFormDialog({ open, onOpenChange, doctor }: DoctorFormDialogProps) {
  const isEditing = Boolean(doctor);
  const createMutation = useCreateDoctor();
  const updateMutation = useUpdateDoctor(doctor?._id ?? '');
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DoctorFormValues>({
    resolver: zodResolver(doctorFormSchema),
    defaultValues: EMPTY_VALUES,
  });

  useEffect(() => {
    if (open) {
      if (doctor) {
        reset({
          name: doctor.name,
          specialization: doctor.specialization,
          hospital: doctor.hospital,
          phone: doctor.phone,
          email: doctor.email,
        });
      } else {
        reset(EMPTY_VALUES);
      }
    }
  }, [open, doctor, reset]);

  const onSubmit = (values: DoctorFormValues) => {
    if (isEditing) {
      updateMutation.mutate(values, {
        onSuccess: () => onOpenChange(false),
      });
    } else {
      createMutation.mutate(values, {
        onSuccess: () => onOpenChange(false),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-2xl border-0 bg-card p-6 text-foreground shadow-[0_20px_30px_rgba(0,0,0,0.12)] sm:max-w-lg">
        <div className="flex items-start gap-3.5">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#e9f3f2] text-[#27898a] dark:bg-teal-500/15 dark:text-teal-300">
            <Stethoscope className="size-5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0">
            <DialogTitle className="font-nunito text-xl font-bold leading-7 text-foreground">
              {isEditing ? 'Edit Doctor' : 'Add New Doctor'}
            </DialogTitle>
            <DialogDescription className="mt-0.5 font-manrope text-sm text-muted-foreground">
              {isEditing
                ? 'Update the physician profile details below.'
                : 'Enter the physician details to register them in the directory.'}
            </DialogDescription>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-2 space-y-4" noValidate>
          <label
            htmlFor="doctor-name"
            className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
          >
            Full Name <span className="text-[#ff6f61]">*</span>
            <input
              id="doctor-name"
              placeholder="Dr. Ayesha Rahman"
              aria-invalid={Boolean(errors.name)}
              disabled={isSubmitting}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <label
              htmlFor="doctor-specialization"
              className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
            >
              Specialization <span className="text-[#ff6f61]">*</span>
              <input
                id="doctor-specialization"
                placeholder="Cardiology"
                aria-invalid={Boolean(errors.specialization)}
                disabled={isSubmitting}
                className={INPUT_CLASS}
                {...register('specialization')}
              />
              {errors.specialization ? (
                <span
                  role="alert"
                  className="mt-1 block text-xs font-medium text-[#c94f45] dark:text-red-400"
                >
                  {errors.specialization.message}
                </span>
              ) : null}
            </label>

            <label
              htmlFor="doctor-hospital"
              className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
            >
              Hospital <span className="text-[#ff6f61]">*</span>
              <input
                id="doctor-hospital"
                placeholder="Square Hospital"
                aria-invalid={Boolean(errors.hospital)}
                disabled={isSubmitting}
                className={INPUT_CLASS}
                {...register('hospital')}
              />
              {errors.hospital ? (
                <span
                  role="alert"
                  className="mt-1 block text-xs font-medium text-[#c94f45] dark:text-red-400"
                >
                  {errors.hospital.message}
                </span>
              ) : null}
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label
              htmlFor="doctor-phone"
              className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
            >
              Phone Number <span className="text-[#ff6f61]">*</span>
              <input
                id="doctor-phone"
                type="tel"
                placeholder="+880 1711-000000"
                aria-invalid={Boolean(errors.phone)}
                disabled={isSubmitting}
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
              htmlFor="doctor-email"
              className="block font-manrope text-sm font-medium text-[#515b60] dark:text-muted-foreground"
            >
              Email Address <span className="text-[#ff6f61]">*</span>
              <input
                id="doctor-email"
                type="email"
                placeholder="doctor@hospital.org"
                aria-invalid={Boolean(errors.email)}
                disabled={isSubmitting}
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

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="w-full rounded-[14px] border border-border bg-card px-5 py-2.5 font-manrope text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50 sm:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-[14px] border border-[#accbcb] bg-[#2c7b7d] px-5 py-2.5 font-manrope text-sm font-semibold text-white shadow-2xs transition-colors hover:bg-[#236a6c] disabled:opacity-60 sm:w-auto"
            >
              {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : null}
              <span>
                {isSubmitting
                  ? isEditing
                    ? 'Saving...'
                    : 'Adding...'
                  : isEditing
                    ? 'Save Changes'
                    : 'Add Doctor'}
              </span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
