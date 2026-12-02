import type { PatientCondition } from './api';

export type TrendRange = '7d' | '30d' | '12m';
export type TrendInterval = 'day' | 'month';

export interface DashboardSummary {
  totalDoctors: number;
  totalPatients: number;
  avgPatientsPerDoctor: number;
  newPatientsLast30Days: number;
  newDoctorsLast30Days: number;
  doctorsGrowthPercent: number;
  patientsGrowthPercent: number;
  previousPeriod: {
    doctors: number;
    patients: number;
  };
}

export interface PatientsPerDoctorItem {
  doctorId: string;
  name: string;
  specialization: string;
  hospital: string;
  patientCount: number;
}

export interface TrendPoint {
  date: string;
  label: string;
  patients: number;
  doctors: number;
}

export interface TrendsResult {
  range: TrendRange;
  interval: TrendInterval;
  series: TrendPoint[];
}

export interface ConditionBreakdownItem {
  condition: PatientCondition;
  count: number;
  percentage: number;
}

export interface ConditionsResult {
  total: number;
  items: ConditionBreakdownItem[];
}

export interface SpecializationBreakdownItem {
  specialization: string;
  doctorCount: number;
  patientCount: number;
}
