import type { PatientCondition, PatientGender } from './api';
import type { SortOrder } from './doctor';

export type PatientSortField = 'createdAt' | 'name' | 'age';

export interface PopulatedDoctor {
  _id: string;
  name: string;
  specialization: string;
}

export interface Patient {
  _id: string;
  name: string;
  age: number;
  gender: PatientGender;
  phone: string;
  email?: string;
  condition: PatientCondition;
  notes?: string;
  doctor: PopulatedDoctor | null;
  createdAt: string;
  updatedAt: string;
}

export interface PatientListParams {
  page?: number;
  limit?: number;
  search?: string;
  condition?: PatientCondition | '';
  gender?: PatientGender | '';
  doctor?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: PatientSortField;
  order?: SortOrder;
}
