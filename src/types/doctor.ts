export type SortOrder = 'asc' | 'desc';
export type DoctorSortField = 'createdAt' | 'name' | 'patientCount';

export interface Doctor {
  _id: string;
  name: string;
  specialization: string;
  hospital: string;
  phone: string;
  email: string;
  patientCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface DoctorFilterOptions {
  specializations: string[];
  hospitals: string[];
}

export interface DoctorListParams {
  page?: number;
  limit?: number;
  search?: string;
  specialization?: string;
  hospital?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy?: DoctorSortField;
  order?: SortOrder;
}
