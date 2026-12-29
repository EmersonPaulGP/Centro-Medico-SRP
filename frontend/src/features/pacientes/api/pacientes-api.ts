import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse, PagedResult } from '@/types/api';
import type {
  ActualizarPacienteDto,
  CambiarEstadoPacienteResponseDto,
  CrearPacienteDto,
  GuardarPacienteInfoDto,
  PacienteDto,
  PacienteFiltroDto,
  PacienteInfoDto,
} from '@/features/pacientes/types/pacientes';

export async function listPacientesApi(
  filtro: PacienteFiltroDto = {},
): Promise<PagedResult<PacienteDto>> {
  const params: Record<string, string | number | boolean> = {
    pagina: filtro.pagina ?? 1,
    registrosPorPagina: filtro.registrosPorPagina ?? 10,
  };

  if (filtro.busqueda?.trim()) {
    params.busqueda = filtro.busqueda.trim();
  }
  if (filtro.idPais?.trim()) {
    params.idPais = filtro.idPais.trim();
  }
  if (filtro.soloActivos !== undefined) {
    params.soloActivos = filtro.soloActivos;
  }

  return unwrapResponse(
    apiClient.get<ApiResponse<PagedResult<PacienteDto>>>('/pacientes', {
      params,
    }),
  );
}

export async function getPacienteByIdApi(id: number): Promise<PacienteDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<PacienteDto>>(`/pacientes/${id}`),
  );
}

export async function getPacienteByDniApi(dni: string): Promise<PacienteDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<PacienteDto>>(
      `/pacientes/dni/${encodeURIComponent(dni.trim())}`,
    ),
  );
}

export async function createPacienteApi(
  payload: CrearPacienteDto,
): Promise<PacienteDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<PacienteDto>>('/pacientes', payload),
  );
}

export async function updatePacienteApi(
  id: number,
  payload: ActualizarPacienteDto,
): Promise<PacienteDto> {
  return unwrapResponse(
    apiClient.put<ApiResponse<PacienteDto>>(`/pacientes/${id}`, payload),
  );
}

export async function togglePacienteEstadoApi(
  id: number,
  activo: boolean,
): Promise<CambiarEstadoPacienteResponseDto> {
  return unwrapResponse(
    apiClient.patch<ApiResponse<CambiarEstadoPacienteResponseDto>>(
      `/pacientes/${id}/estado`,
      { activo },
    ),
  );
}

export async function bajaPacienteApi(id: number): Promise<void> {
  return unwrapResponse(apiClient.delete<''>(`/pacientes/${id}`));
}

export async function getPacienteInfoApi(
  idPaciente: number,
): Promise<PacienteInfoDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<PacienteInfoDto>>(
      `/pacientes/${idPaciente}/antecedentes`,
    ),
  );
}

export async function savePacienteInfoApi(
  idPaciente: number,
  payload: GuardarPacienteInfoDto,
): Promise<PacienteInfoDto> {
  return unwrapResponse(
    apiClient.put<ApiResponse<PacienteInfoDto>>(
      `/pacientes/${idPaciente}/antecedentes`,
      payload,
    ),
  );
}
