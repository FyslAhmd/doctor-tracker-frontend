'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import type { ApiSuccessResponse } from '@/types/api';
import type {
  ConditionsResult,
  DashboardSummary,
  PatientsPerDoctorItem,
  SpecializationBreakdownItem,
  TrendRange,
  TrendsResult,
} from '@/types/dashboard';

export const dashboardKeys = {
  all: ['dashboard'] as const,
  summary: () => [...dashboardKeys.all, 'summary'] as const,
  patientsPerDoctor: (limit: number) =>
    [...dashboardKeys.all, 'patients-per-doctor', limit] as const,
  trends: (range: TrendRange) => [...dashboardKeys.all, 'trends', range] as const,
  conditions: () => [...dashboardKeys.all, 'conditions'] as const,
  specializations: () => [...dashboardKeys.all, 'specializations'] as const,
};

export function useDashboardSummary() {
  return useQuery({
    queryKey: dashboardKeys.summary(),
    queryFn: async () => {
      const { data } = await api.get<ApiSuccessResponse<DashboardSummary>>('/dashboard/summary');
      return data.data;
    },
    staleTime: 30 * 1000,
  });
}

export function usePatientsPerDoctor(limit = 10) {
  return useQuery({
    queryKey: dashboardKeys.patientsPerDoctor(limit),
    queryFn: async () => {
      const { data } = await api.get<ApiSuccessResponse<PatientsPerDoctorItem[]>>(
        '/dashboard/patients-per-doctor',
        { params: { limit } }
      );
      return data.data;
    },
    staleTime: 30 * 1000,
  });
}

export function useDashboardTrends(range: TrendRange) {
  return useQuery({
    queryKey: dashboardKeys.trends(range),
    queryFn: async () => {
      const interval = range === '12m' ? 'month' : 'day';
      const { data } = await api.get<ApiSuccessResponse<TrendsResult>>('/dashboard/trends', {
        params: { range, interval },
      });
      return data.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 30 * 1000,
  });
}

export function useDashboardConditions() {
  return useQuery({
    queryKey: dashboardKeys.conditions(),
    queryFn: async () => {
      const { data } = await api.get<ApiSuccessResponse<ConditionsResult>>('/dashboard/conditions');
      return data.data;
    },
    staleTime: 30 * 1000,
  });
}

export function useDashboardSpecializations() {
  return useQuery({
    queryKey: dashboardKeys.specializations(),
    queryFn: async () => {
      const { data } = await api.get<ApiSuccessResponse<SpecializationBreakdownItem[]>>(
        '/dashboard/specializations'
      );
      return data.data;
    },
    staleTime: 30 * 1000,
  });
}
