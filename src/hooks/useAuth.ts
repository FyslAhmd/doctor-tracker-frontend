'use client';

import { useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { api, getApiErrorMessage } from '@/lib/api';
import type { LoginFormValues } from '@/schemas/auth.schema';
import { useAuthStore } from '@/stores/authStore';
import type { ApiSuccessResponse } from '@/types/api';
import type { AuthUser, AuthUserPayload } from '@/types/auth';

export const AUTH_ME_QUERY_KEY = ['auth', 'me'] as const;

async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await api.get<ApiSuccessResponse<AuthUserPayload>>('/auth/me');
  return data.data.user;
}

export function useCurrentUser() {
  const setUser = useAuthStore((state) => state.setUser);
  const clearUser = useAuthStore((state) => state.clearUser);

  const query = useQuery({
    queryKey: AUTH_ME_QUERY_KEY,
    queryFn: fetchCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (query.data) {
      setUser(query.data);
    } else if (query.isError) {
      clearUser();
    }
  }, [query.data, query.isError, setUser, clearUser]);

  return query;
}

export function useLogin(redirectTo = '/dashboard') {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setUser = useAuthStore((state) => state.setUser);

  return useMutation({
    mutationFn: async (values: LoginFormValues): Promise<AuthUser> => {
      const { data } = await api.post<ApiSuccessResponse<AuthUserPayload>>('/auth/login', values);
      return data.data.user;
    },
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(AUTH_ME_QUERY_KEY, user);
      toast.success(`Welcome back, ${user.name}`);
      const safeTarget =
        redirectTo.startsWith('/') && !redirectTo.startsWith('//') && redirectTo !== '/login'
          ? redirectTo
          : '/dashboard';
      router.replace(safeTarget);
      router.refresh();
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Unable to sign in'));
    },
  });
}

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearUser = useAuthStore((state) => state.clearUser);

  return useMutation({
    mutationFn: async (): Promise<void> => {
      await api.post('/auth/logout');
    },
    onSuccess: () => {
      clearUser();
      queryClient.clear();
      toast.success('Signed out successfully');
      router.replace('/login');
      router.refresh();
    },
    onError: (error) => {
      // Clear local auth state even if the cookie already expired
      clearUser();
      queryClient.clear();
      toast.error(getApiErrorMessage(error, 'Signed out locally'));
      router.replace('/login');
    },
  });
}
