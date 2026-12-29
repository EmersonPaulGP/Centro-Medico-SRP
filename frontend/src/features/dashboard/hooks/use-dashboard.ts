import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/features/auth';
import {
  getDashboardResumenApi,
  getProximosTurnosApi,
  getRecaudacionMensualApi,
  getTurnosPorEspecialidadApi,
} from '@/features/dashboard/api/dashboard-api';
import { ROLES } from '@/lib/constants';

const DASHBOARD_STALE_TIME = 60_000; // 1 minuto

export const dashboardKeys = {
  all: ['dashboard'] as const,
  resumen: () => [...dashboardKeys.all, 'resumen'] as const,
  especialidades: (mes?: number, anio?: number) =>
    [...dashboardKeys.all, 'turnos-por-especialidad', { mes, anio }] as const,
  recaudacion: (anio: number) =>
    [...dashboardKeys.all, 'recaudacion-mensual', { anio }] as const,
  proximosTurnos: (cantidad: number) =>
    [...dashboardKeys.all, 'proximos-turnos', { cantidad }] as const,
};

interface DashboardQueryOptions {
  enabled?: boolean;
}

export function useDashboardResumenQuery(options?: DashboardQueryOptions) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );
  const isAdmin = useAuthStore(
    (state) => state.user?.rol === ROLES.ADMINISTRADOR,
  );

  return useQuery({
    queryKey: dashboardKeys.resumen(),
    queryFn: getDashboardResumenApi,
    staleTime: DASHBOARD_STALE_TIME,
    enabled: isAuthenticated && isAdmin && (options?.enabled ?? true),
  });
}

export function useTurnosPorEspecialidadQuery(
  mes?: number,
  anio?: number,
  options?: DashboardQueryOptions,
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );
  const isAdmin = useAuthStore(
    (state) => state.user?.rol === ROLES.ADMINISTRADOR,
  );

  return useQuery({
    queryKey: dashboardKeys.especialidades(mes, anio),
    queryFn: () => getTurnosPorEspecialidadApi({ mes, anio }),
    placeholderData: keepPreviousData,
    staleTime: DASHBOARD_STALE_TIME,
    enabled: isAuthenticated && isAdmin && (options?.enabled ?? true),
  });
}

export function useRecaudacionMensualQuery(
  anio: number,
  options?: DashboardQueryOptions,
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );
  const isAdmin = useAuthStore(
    (state) => state.user?.rol === ROLES.ADMINISTRADOR,
  );

  return useQuery({
    queryKey: dashboardKeys.recaudacion(anio),
    queryFn: () => getRecaudacionMensualApi(anio),
    placeholderData: keepPreviousData,
    staleTime: DASHBOARD_STALE_TIME,
    enabled:
      isAuthenticated &&
      isAdmin &&
      Number.isInteger(anio) &&
      anio > 1900 &&
      (options?.enabled ?? true),
  });
}

export function useProximosTurnosQuery(
  cantidad = 10,
  options?: DashboardQueryOptions,
) {
  const isAuthenticated = useAuthStore(
    (state) => state.status === 'authenticated',
  );
  const canViewProximos = useAuthStore(
    (state) =>
      state.user?.rol === ROLES.ADMINISTRADOR ||
      state.user?.rol === ROLES.RECEPCIONISTA,
  );

  return useQuery({
    queryKey: dashboardKeys.proximosTurnos(cantidad),
    queryFn: () => getProximosTurnosApi(cantidad),
    placeholderData: keepPreviousData,
    staleTime: DASHBOARD_STALE_TIME,
    enabled:
      isAuthenticated && canViewProximos && (options?.enabled ?? true),
  });
}
