'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, getApiErrorMessage } from '@/lib/api';
import type { EditPatientFormValues } from '@/schemas/patient.schema';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { Doctor } from '@/types/doctor';
import type { Patient, PatientListParams } from '@/types/patient';
import { doctorKeys } from './useDoctors';

export const patientKeys = {
  all: ['patients'] as const,
  lists: () => [...patientKeys.all, 'list'] as const,
  list: (params: PatientListParams) => [...patientKeys.lists(), params] as const,
  detail: (id: string) => [...patientKeys.all, 'detail', id] as const,
};

function cleanParams<T extends object>(params: T): Record<string, string | number> {
  const cleaned: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      cleaned[key] = value as string | number;
    }
  }
  return cleaned;
}

export function usePatients(params: PatientListParams) {
  return useQuery({
    queryKey: patientKeys.list(params),
    queryFn: async () => {
      const { data } = await api.get<ApiPaginatedResponse<Patient>>('/patients', {
        params: cleanParams(params),
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useDoctorSelectOptions() {
  return useQuery({
    queryKey: [...doctorKeys.all, 'select-options'] as const,
    queryFn: async () => {
      const { data } = await api.get<ApiPaginatedResponse<Doctor>>('/doctors', {
        params: { page: 1, limit: 50, sortBy: 'name', order: 'asc' },
      });
      return data.data;
    },
    staleTime: 2 * 60 * 1000,
  });
}

interface UpdatePatientVariables {
  id: string;
  values: EditPatientFormValues;
}

export function useUpdatePatient() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, values }: UpdatePatientVariables) => {
      const { data } = await api.patch<ApiSuccessResponse<Patient>>(`/patients/${id}`, values);
      return data.data;
    },
    onSuccess: (patient) => {
      void queryClient.invalidateQueries({ queryKey: patientKeys.all });
      void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`${patient.name} has been updated`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update patient'));
    },
  });
}

interface DeletePatientContext {
  previousLists: [readonly unknown[], ApiPaginatedResponse<Patient> | undefined][];
}

export function useDeletePatient() {
  const queryClient = useQueryClient();

  return useMutation<{ id: string }, unknown, string, DeletePatientContext>({
    mutationFn: async (patientId: string) => {
      const { data } = await api.delete<ApiSuccessResponse<{ id: string }>>(
        `/patients/${patientId}`
      );
      return data.data;
    },
    onMutate: async (patientId) => {
      await queryClient.cancelQueries({ queryKey: patientKeys.lists() });

      const previousLists = queryClient.getQueriesData<ApiPaginatedResponse<Patient>>({
        queryKey: patientKeys.lists(),
      });

      for (const [queryKey, cached] of previousLists) {
        if (!cached) continue;
        const nextData = cached.data.filter((p) => p._id !== patientId);
        if (nextData.length !== cached.data.length) {
          queryClient.setQueryData<ApiPaginatedResponse<Patient>>(queryKey, {
            ...cached,
            data: nextData,
            meta: {
              ...cached.meta,
              total: Math.max(0, cached.meta.total - 1),
            },
          });
        }
      }

      return { previousLists };
    },
    onError: (error, _patientId, context) => {
      if (context) {
        for (const [queryKey, cached] of context.previousLists) {
          queryClient.setQueryData(queryKey, cached);
        }
      }
      toast.error(getApiErrorMessage(error, 'Failed to delete patient'));
    },
    onSuccess: () => {
      toast.success('Patient deleted successfully');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: patientKeys.all });
      void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
