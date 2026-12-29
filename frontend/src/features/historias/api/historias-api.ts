import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse, PagedResult } from '@/types/api';
import type {
  CrearHistoriaDto,
  HistoriaDetalleDto,
  HistoriaFiltroDto,
} from '@/features/historias/types/historias';

export async function getHistoriaPacienteApi(
  idPaciente: number,
  filtro: HistoriaFiltroDto = {},
): Promise<PagedResult<HistoriaDetalleDto>> {
  const params: Record<string, string | number> = {
    pagina: filtro.pagina ?? 1,
    registrosPorPagina: filtro.registrosPorPagina ?? 15,
  };

  if (filtro.idMedico !== undefined) {
    params.idMedico = filtro.idMedico;
  }
  if (filtro.desde) {
    params.desde = filtro.desde;
  }
  if (filtro.hasta) {
    params.hasta = filtro.hasta;
  }
  if (filtro.terminoBusqueda?.trim()) {
    params.terminoBusqueda = filtro.terminoBusqueda.trim();
  }

  return unwrapResponse(
    apiClient.get<ApiResponse<PagedResult<HistoriaDetalleDto>>>(
      `/pacientes/${idPaciente}/historia`,
      { params },
    ),
  );
}

export async function getHistoriaByIdApi(
  id: number,
): Promise<HistoriaDetalleDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<HistoriaDetalleDto>>(`/historias/${id}`),
  );
}

export async function createHistoriaApi(
  payload: CrearHistoriaDto,
): Promise<HistoriaDetalleDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<HistoriaDetalleDto>>('/historias', payload),
  );
}
