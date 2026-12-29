import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import {
  createEspecialidadApi,
  getConceptosPagoApi,
  getEspecialidadesApi,
  getEstadosPagoApi,
  getEstadosTurnoApi,
  getPaisesApi,
} from '@/features/catalogos/api/catalogos-api';

const STATIC_CATALOG_STALE_TIME = 30 * 60 * 1000; // 30 min
const ESPECIALIDADES_STALE_TIME = 10 * 60 * 1000; // 10 min

export const catalogoKeys = {
  all: ['catalogos'] as const,
  paises: () => [...catalogoKeys.all, 'paises'] as const,
  especialidadesAll: () => [...catalogoKeys.all, 'especialidades'] as const,
  especialidades: (soloActivas: boolean) =>
    [...catalogoKeys.all, 'especialidades', { soloActivas }] as const,
  estadosTurno: () => [...catalogoKeys.all, 'estados-turno'] as const,
  conceptosPago: () => [...catalogoKeys.all, 'conceptos-pago'] as const,
  estadosPago: () => [...catalogoKeys.all, 'estados-pago'] as const,
};

interface CatalogQueryOptions {
  enabled?: boolean;
}

export function usePaisesQuery(options?: CatalogQueryOptions) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: catalogoKeys.paises(),
    queryFn: getPaisesApi,
    staleTime: STATIC_CATALOG_STALE_TIME,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function useEspecialidadesQuery(
  soloActivas = true,
  options?: CatalogQueryOptions,
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: catalogoKeys.especialidades(soloActivas),
    queryFn: () => getEspecialidadesApi(soloActivas),
    staleTime: ESPECIALIDADES_STALE_TIME,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function useEstadosTurnoQuery(options?: CatalogQueryOptions) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: catalogoKeys.estadosTurno(),
    queryFn: getEstadosTurnoApi,
    staleTime: STATIC_CATALOG_STALE_TIME,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function useConceptosPagoQuery(options?: CatalogQueryOptions) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: catalogoKeys.conceptosPago(),
    queryFn: getConceptosPagoApi,
    staleTime: STATIC_CATALOG_STALE_TIME,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function useEstadosPagoQuery(options?: CatalogQueryOptions) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );

  return useQuery({
    queryKey: catalogoKeys.estadosPago(),
    queryFn: getEstadosPagoApi,
    staleTime: STATIC_CATALOG_STALE_TIME,
    enabled: isAuthenticated && (options?.enabled ?? true),
  });
}

export function useCreateEspecialidadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEspecialidadApi,
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: catalogoKeys.especialidadesAll(),
      });
    },
  });
}
