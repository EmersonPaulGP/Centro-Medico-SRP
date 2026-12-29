import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse, PagedResult } from '@/types/api';
import type {
  ActualizarMedicoDto,
  AsignarEspecialidadDto,
  CambiarEstadoMedicoResponseDto,
  CrearMedicoDto,
  MedicoDetalleDto,
  MedicoFiltroDto,
} from '@/features/medicos/types/medicos';

export async function listMedicosApi(
  filtro: MedicoFiltroDto = {},
): Promise<PagedResult<MedicoDetalleDto>> {
  const params: Record<string, string | number | boolean> = {
    pagina: filtro.pagina ?? 1,
    registrosPorPagina: filtro.registrosPorPagina ?? 10,
  };

  if (filtro.busqueda?.trim()) {
    params.busqueda = filtro.busqueda.trim();
  }
  if (filtro.idEspecialidad !== undefined) {
    params.idEspecialidad = filtro.idEspecialidad;
  }
  if (filtro.soloActivos !== undefined) {
    params.soloActivos = filtro.soloActivos;
  }

  return unwrapResponse(
    apiClient.get<ApiResponse<PagedResult<MedicoDetalleDto>>>('/medicos', {
      params,
    }),
  );
}

export async function getMedicoByIdApi(id: number): Promise<MedicoDetalleDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<MedicoDetalleDto>>(`/medicos/${id}`),
  );
}

export async function createMedicoApi(
  payload: CrearMedicoDto,
): Promise<MedicoDetalleDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<MedicoDetalleDto>>('/medicos', payload),
  );
}

export async function updateMedicoApi(
  id: number,
  payload: ActualizarMedicoDto,
): Promise<MedicoDetalleDto> {
  return unwrapResponse(
    apiClient.put<ApiResponse<MedicoDetalleDto>>(`/medicos/${id}`, payload),
  );
}

export async function toggleMedicoEstadoApi(
  id: number,
  activo: boolean,
): Promise<CambiarEstadoMedicoResponseDto> {
  return unwrapResponse(
    apiClient.patch<ApiResponse<CambiarEstadoMedicoResponseDto>>(
      `/medicos/${id}/estado`,
      { activo },
    ),
  );
}

export async function bajaMedicoApi(id: number): Promise<void> {
  return unwrapResponse(apiClient.delete<''>(`/medicos/${id}`));
}

/**
 * Reemplaza en bloque las especialidades enviando un array JSON plano AsignarEspecialidadDto[].
 */
export async function reemplazarEspecialidadesApi(
  id: number,
  especialidades: AsignarEspecialidadDto[],
): Promise<MedicoDetalleDto> {
  return unwrapResponse(
    apiClient.put<ApiResponse<MedicoDetalleDto>>(
      `/medicos/${id}/especialidades`,
      especialidades,
    ),
  );
}

export async function asignarEspecialidadApi(
  id: number,
  payload: AsignarEspecialidadDto,
): Promise<MedicoDetalleDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<MedicoDetalleDto>>(
      `/medicos/${id}/especialidades`,
      payload,
    ),
  );
}

export async function removerEspecialidadApi(
  id: number,
  idEspecialidad: number,
): Promise<MedicoDetalleDto> {
  return unwrapResponse(
    apiClient.delete<ApiResponse<MedicoDetalleDto>>(
      `/medicos/${id}/especialidades/${idEspecialidad}`,
    ),
  );
}
