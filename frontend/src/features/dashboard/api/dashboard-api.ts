import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type {
  DashboardResumenDto,
  RecaudacionMensualDto,
  TurnoResumenDto,
  TurnosPorEspecialidadDto,
  TurnosPorEspecialidadFiltro,
} from '@/features/dashboard/types/dashboard';

export async function getDashboardResumenApi(): Promise<DashboardResumenDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<DashboardResumenDto>>('/dashboard/resumen'),
  );
}

export async function getTurnosPorEspecialidadApi(
  filtro: TurnosPorEspecialidadFiltro = {},
): Promise<TurnosPorEspecialidadDto[]> {
  const params: Record<string, number> = {};

  if (filtro.mes !== undefined) {
    params.mes = filtro.mes;
  }
  if (filtro.anio !== undefined) {
    params.anio = filtro.anio;
  }

  return unwrapResponse(
    apiClient.get<ApiResponse<TurnosPorEspecialidadDto[]>>(
      '/dashboard/turnos-por-especialidad',
      { params },
    ),
  );
}

export async function getRecaudacionMensualApi(
  anio?: number,
): Promise<RecaudacionMensualDto[]> {
  const params: Record<string, number> = {};
  if (anio !== undefined) {
    params.anio = anio;
  }

  return unwrapResponse(
    apiClient.get<ApiResponse<RecaudacionMensualDto[]>>(
      '/dashboard/recaudacion-mensual',
      { params },
    ),
  );
}

export async function getProximosTurnosApi(
  cantidad = 10,
): Promise<TurnoResumenDto[]> {
  const safeCantidad = Math.min(Math.max(Math.trunc(cantidad) || 10, 1), 50);

  return unwrapResponse(
    apiClient.get<ApiResponse<TurnoResumenDto[]>>(
      '/dashboard/proximos-turnos',
      {
        params: { cantidad: safeCantidad },
      },
    ),
  );
}
