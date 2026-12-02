'use client';

import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { api, getApiErrorMessage } from '@/lib/api';
import type { DoctorFormValues } from '@/schemas/doctor.schema';
import type { CreatePatientFormValues } from '@/schemas/patient.schema';
import type { ApiPaginatedResponse, ApiSuccessResponse } from '@/types/api';
import type { Doctor, DoctorFilterOptions, DoctorListParams } from '@/types/doctor';
import type { Patient, PatientListParams } from '@/types/patient';

export const doctorKeys = {
  all: ['doctors'] as const,
  lists: () => [...doctorKeys.all, 'list'] as const,
  list: (params: DoctorListParams) => [...doctorKeys.lists(), params] as const,
  details: () => [...doctorKeys.all, 'detail'] as const,
  detail: (id: string) => [...doctorKeys.details(), id] as const,
  filterOptions: () => [...doctorKeys.all, 'filter-options'] as const,
  patientsRoot: (doctorId: string) => [...doctorKeys.detail(doctorId), 'patients'] as const,
  patients: (doctorId: string, params: Omit<PatientListParams, 'doctor'>) =>
    [...doctorKeys.patientsRoot(doctorId), params] as const,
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

export function useDoctors(params: DoctorListParams) {
  return useQuery({
    queryKey: doctorKeys.list(params),
    queryFn: async () => {
      const { data } = await api.get<ApiPaginatedResponse<Doctor>>('/doctors', {
        params: cleanParams(params),
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useDoctor(id: string) {
  return useQuery({
    queryKey: doctorKeys.detail(id),
    queryFn: async () => {
      const { data } = await api.get<ApiSuccessResponse<Doctor>>(`/doctors/${id}`);
      return data.data;
    },
    enabled: Boolean(id),
  });
}

export function useDoctorFilterOptions() {
  return useQuery({
    queryKey: doctorKeys.filterOptions(),
    queryFn: async () => {
      const { data } = await api.get<ApiSuccessResponse<DoctorFilterOptions>>(
        '/doctors/filters/options'
      );
      return data.data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useCreateDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: DoctorFormValues) => {
      const { data } = await api.post<ApiSuccessResponse<Doctor>>('/doctors', values);
      return data.data;
    },
    onSuccess: (doctor) => {
      void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`${doctor.name} has been added`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to add doctor'));
    },
  });
}

export function useUpdateDoctor(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: DoctorFormValues) => {
      const { data } = await api.patch<ApiSuccessResponse<Doctor>>(`/doctors/${id}`, values);
      return data.data;
    },
    onSuccess: (doctor) => {
      void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`${doctor.name} has been updated`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to update doctor'));
    },
  });
}

export function useDeleteDoctor() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<
        ApiSuccessResponse<{ id: string; deletedPatients: number }>
      >(`/doctors/${id}`);
      return data.data;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Doctor deleted successfully');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to delete doctor'));
    },
  });
}

export function useDoctorPatients(doctorId: string, params: Omit<PatientListParams, 'doctor'>) {
  return useQuery({
    queryKey: doctorKeys.patients(doctorId, params),
    queryFn: async () => {
      const { data } = await api.get<ApiPaginatedResponse<Patient>>(
        `/doctors/${doctorId}/patients`,
        { params: cleanParams(params) }
      );
      return data;
    },
    enabled: Boolean(doctorId),
    placeholderData: keepPreviousData,
  });
}

export function useCreateDoctorPatient(doctorId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: CreatePatientFormValues) => {
      const payload = {
        ...values,
        email: values.email || undefined,
        notes: values.notes || undefined,
      };
      const { data } = await api.post<ApiSuccessResponse<Patient>>(
        `/doctors/${doctorId}/patients`,
        payload
      );
      return data.data;
    },
    onSuccess: (patient) => {
      void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success(`${patient.name} added to patient list`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to add patient'));
    },
  });
}

interface DeleteDoctorPatientContext {
  previousLists: [readonly unknown[], ApiPaginatedResponse<Patient> | undefined][];
  previousDoctor: Doctor | undefined;
}

export function useDeleteDoctorPatient(doctorId: string) {
  const queryClient = useQueryClient();

  return useMutation<{ id: string }, unknown, string, DeleteDoctorPatientContext>({
    mutationFn: async (patientId: string) => {
      const { data } = await api.delete<ApiSuccessResponse<{ id: string }>>(
        `/doctors/${doctorId}/patients/${patientId}`
      );
      return data.data;
    },
    onMutate: async (patientId) => {
      await queryClient.cancelQueries({ queryKey: doctorKeys.patientsRoot(doctorId) });
      await queryClient.cancelQueries({ queryKey: doctorKeys.detail(doctorId) });

      const previousLists = queryClient.getQueriesData<ApiPaginatedResponse<Patient>>({
        queryKey: doctorKeys.patientsRoot(doctorId),
      });
      const previousDoctor = queryClient.getQueryData<Doctor>(doctorKeys.detail(doctorId));

      for (const [queryKey, cached] of previousLists) {
        if (!cached) continue;
        const nextData = cached.data.filter((p) => p._id !== patientId);
        const removed = nextData.length !== cached.data.length;
        if (removed) {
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

      if (previousDoctor) {
        queryClient.setQueryData<Doctor>(doctorKeys.detail(doctorId), {
          ...previousDoctor,
          patientCount: Math.max(0, previousDoctor.patientCount - 1),
        });
      }

      return { previousLists, previousDoctor };
    },
    onError: (error, _patientId, context) => {
      if (context) {
        for (const [queryKey, cached] of context.previousLists) {
          queryClient.setQueryData(queryKey, cached);
        }
        if (context.previousDoctor) {
          queryClient.setQueryData(doctorKeys.detail(doctorId), context.previousDoctor);
        }
      }
      toast.error(getApiErrorMessage(error, 'Failed to remove patient'));
    },
    onSuccess: () => {
      toast.success('Patient removed successfully');
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: doctorKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['patients'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
