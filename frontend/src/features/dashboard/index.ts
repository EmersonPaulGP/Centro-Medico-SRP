export {
  getDashboardResumenApi,
  getProximosTurnosApi,
  getRecaudacionMensualApi,
  getTurnosPorEspecialidadApi,
} from '@/features/dashboard/api/dashboard-api';
export {
  dashboardKeys,
  useDashboardResumenQuery,
  useProximosTurnosQuery,
  useRecaudacionMensualQuery,
  useTurnosPorEspecialidadQuery,
} from '@/features/dashboard/hooks/use-dashboard';
export type {
  DashboardResumenDto,
  RecaudacionMensualDto,
  TurnoResumenDto,
  TurnosPorEspecialidadDto,
  TurnosPorEspecialidadFiltro,
} from '@/features/dashboard/types/dashboard';
