export interface FieldError {
  field: string;
  message: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  message?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiPaginatedResponse<T> {
  success: true;
  data: T[];
  meta: PaginationMeta;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: FieldError[];
}

export type PatientCondition =
  | 'diabetes'
  | 'hypertension'
  | 'cardiac'
  | 'asthma'
  | 'fracture'
  | 'infection'
  | 'cancer'
  | 'other';

export type PatientGender = 'male' | 'female' | 'other';
