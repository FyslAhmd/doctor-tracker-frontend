import { z } from 'zod';

const PHONE_REGEX = /^[+]?[\d\s\-()]{7,20}$/;

export const doctorFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be at most 100 characters'),
  specialization: z
    .string()
    .trim()
    .min(2, 'Specialization must be at least 2 characters')
    .max(100, 'Specialization must be at most 100 characters'),
  hospital: z
    .string()
    .trim()
    .min(2, 'Hospital must be at least 2 characters')
    .max(150, 'Hospital must be at most 150 characters'),
  phone: z.string().trim().regex(PHONE_REGEX, 'Enter a valid phone number'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
});

export type DoctorFormValues = z.infer<typeof doctorFormSchema>;
