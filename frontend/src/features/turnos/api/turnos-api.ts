import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse, PagedResult } from '@/types/api';
import type {
  ActualizarEstadoTurnoDto,
  AgendarTurnoDto,
  CancelarTurnoDto,
  TurnoDetalleDto,
  TurnoFiltroAgendaDto,
} from '@/features/turnos/types/turnos';

export async function listTurnosApi(
  filtro: TurnoFiltroAgendaDto = {},
): Promise<PagedResult<TurnoDetalleDto>> {
  const params: Record<string, string | number> = {
    pagina: filtro.pagina ?? 1,
    registrosPorPagina: filtro.registrosPorPagina ?? 20,
  };

  if (filtro.idMedico !== undefined) {
    params.idMedico = filtro.idMedico;
  }
  if (filtro.idPaciente !== undefined) {
    params.idPaciente = filtro.idPaciente;
  }
  if (filtro.fechaInicio) {
    params.fechaInicio = filtro.fechaInicio;
  }
  if (filtro.fechaFin) {
    params.fechaFin = filtro.fechaFin;
  }
  if (filtro.idEstado !== undefined) {
    params.idEstado = filtro.idEstado;
  }

  return unwrapResponse(
    apiClient.get<ApiResponse<PagedResult<TurnoDetalleDto>>>('/turnos', {
      params,
    }),
  );
}

export async function getTurnoByIdApi(id: number): Promise<TurnoDetalleDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<TurnoDetalleDto>>(`/turnos/${id}`),
  );
}

export async function agendarTurnoApi(
  payload: AgendarTurnoDto,
): Promise<TurnoDetalleDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<TurnoDetalleDto>>('/turnos', payload),
  );
}

export async function cambiarEstadoTurnoApi(
  id: number,
  payload: ActualizarEstadoTurnoDto,
): Promise<TurnoDetalleDto> {
  return unwrapResponse(
    apiClient.patch<ApiResponse<TurnoDetalleDto>>(
      `/turnos/${id}/estado`,
      payload,
    ),
  );
}

export async function cancelarTurnoApi(
  id: number,
  payload: CancelarTurnoDto,
): Promise<TurnoDetalleDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<TurnoDetalleDto>>(
      `/turnos/${id}/cancelar`,
      payload,
    ),
  );
}
