'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Doctor' : 'Add New Doctor'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the doctor profile details below.'
              : 'Enter the physician information to register them in the directory.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="doctor-name">Full name</Label>
            <Input
              id="doctor-name"
              placeholder="Dr. Ayesha Rahman"
              aria-invalid={Boolean(errors.name)}
              disabled={isSubmitting}
              {...register('name')}
            />
            {errors.name ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {errors.name.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="doctor-specialization">Specialization</Label>
              <Input
                id="doctor-specialization"
                placeholder="Cardiology"
                aria-invalid={Boolean(errors.specialization)}
                disabled={isSubmitting}
                {...register('specialization')}
              />
              {errors.specialization ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.specialization.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-hospital">Hospital</Label>
              <Input
                id="doctor-hospital"
                placeholder="Square Hospital"
                aria-invalid={Boolean(errors.hospital)}
                disabled={isSubmitting}
                {...register('hospital')}
              />
              {errors.hospital ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.hospital.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="doctor-phone">Phone number</Label>
              <Input
                id="doctor-phone"
                type="tel"
                placeholder="+880 1711-000000"
                aria-invalid={Boolean(errors.phone)}
                disabled={isSubmitting}
                {...register('phone')}
              />
              {errors.phone ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="doctor-email">Email address</Label>
              <Input
                id="doctor-email"
                type="email"
                placeholder="doctor@hospital.org"
                aria-invalid={Boolean(errors.email)}
                disabled={isSubmitting}
                {...register('email')}
              />
              {errors.email ? (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.email.message}
                </p>
              ) : null}
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{isEditing ? 'Saving...' : 'Adding...'}</span>
                </>
              ) : isEditing ? (
                'Save changes'
              ) : (
                'Add Doctor'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
