import { z } from 'zod';

const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;

export const PATIENT_CONDITION_VALUES = [
  'diabetes',
  'hypertension',
  'cardiac',
  'asthma',
  'fracture',
  'infection',
  'cancer',
  'other',
] as const;

export const PATIENT_GENDER_VALUES = ['male', 'female', 'other'] as const;

export const createPatientSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  age: z
    .number({ message: 'Please enter a valid age' })
    .int('Age must be a whole number')
    .min(0, 'Age must be between 0 and 120')
    .max(120, 'Age must be between 0 and 120'),
  gender: z.enum(PATIENT_GENDER_VALUES),
  phone: z.string().trim().regex(PHONE_REGEX, 'Enter a valid phone number'),
  email: z
    .string()
    .trim()
    .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: 'Enter a valid email address',
    }),
  condition: z.enum(PATIENT_CONDITION_VALUES),
  notes: z.string().trim().max(1000, 'Notes must be at most 1000 characters'),
});

export const editPatientSchema = createPatientSchema.extend({
  doctor: z.string().min(1, 'Assigned doctor is required'),
});

export type CreatePatientFormValues = z.infer<typeof createPatientSchema>;
export type EditPatientFormValues = z.infer<typeof editPatientSchema>;
