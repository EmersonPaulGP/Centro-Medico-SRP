import { useQuery } from '@tanstack/react-query';
import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse, HealthStatusDto } from '@/types/api';

export const healthKeys = {
  all: ['health'] as const,
};

export async function getHealthApi(): Promise<HealthStatusDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<HealthStatusDto>>('/health'),
  );
}

export function useHealthQuery(options?: { refetchInterval?: number | false }) {
  return useQuery({
    queryKey: healthKeys.all,
    queryFn: getHealthApi,
    staleTime: 30_000,
    retry: false,
    refetchInterval: options?.refetchInterval ?? false,
  });
}
