import type { PatientCondition, PatientGender } from '@/types/api';

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'Doctor Tracker';

export const API_BASE_URL = '/api/v1';

export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 30, 50] as const;

export const PATIENT_CONDITIONS: readonly { value: PatientCondition; label: string }[] = [
  { value: 'diabetes', label: 'Diabetes' },
  { value: 'hypertension', label: 'Hypertension' },
  { value: 'cardiac', label: 'Cardiac' },
  { value: 'asthma', label: 'Asthma' },
  { value: 'fracture', label: 'Fracture' },
  { value: 'infection', label: 'Infection' },
  { value: 'cancer', label: 'Cancer' },
  { value: 'other', label: 'Other' },
] as const;

export const PATIENT_GENDERS: readonly { value: PatientGender; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
] as const;
