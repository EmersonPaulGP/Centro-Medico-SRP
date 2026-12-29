import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse, PagedResult } from '@/types/api';
import type {
  ComprobantePagoDto,
  PagoDetalleDto,
  PagoFiltroDto,
  RegistrarPagoDto,
} from '@/features/pagos/types/pagos';

function buildPagoFilterParams(
  filtro: PagoFiltroDto,
): Record<string, string | number> {
  const params: Record<string, string | number> = {
    pagina: filtro.pagina ?? 1,
    registrosPorPagina: filtro.registrosPorPagina ?? 20,
  };

  if (filtro.idPaciente !== undefined) {
    params.idPaciente = filtro.idPaciente;
  }
  if (filtro.idConcepto !== undefined) {
    params.idConcepto = filtro.idConcepto;
  }
  if (filtro.idEstado !== undefined) {
    params.idEstado = filtro.idEstado;
  }
  if (filtro.desde) {
    params.desde = filtro.desde;
  }
  if (filtro.hasta) {
    params.hasta = filtro.hasta;
  }

  return params;
}

export async function listPagosApi(
  filtro: PagoFiltroDto = {},
): Promise<PagedResult<PagoDetalleDto>> {
  return unwrapResponse(
    apiClient.get<ApiResponse<PagedResult<PagoDetalleDto>>>('/pagos', {
      params: buildPagoFilterParams(filtro),
    }),
  );
}

export async function listPagosByPacienteApi(
  idPaciente: number,
  filtro: PagoFiltroDto = {},
): Promise<PagedResult<PagoDetalleDto>> {
  return unwrapResponse(
    apiClient.get<ApiResponse<PagedResult<PagoDetalleDto>>>(
      `/pacientes/${idPaciente}/pagos`,
      { params: buildPagoFilterParams(filtro) },
    ),
  );
}

export async function getPagoByIdApi(id: number): Promise<PagoDetalleDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<PagoDetalleDto>>(`/pagos/${id}`),
  );
}

export async function getComprobantePagoApi(
  id: number,
): Promise<ComprobantePagoDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<ComprobantePagoDto>>(`/pagos/${id}/comprobante`),
  );
}

export async function registrarPagoApi(
  payload: RegistrarPagoDto,
): Promise<PagoDetalleDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<PagoDetalleDto>>('/pagos', payload),
  );
}
