import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type {
  CatalogoGenericoDto,
  CrearEspecialidadDto,
  EspecialidadDto,
  PaisDto,
} from '@/features/catalogos/types/catalogos';

export async function getPaisesApi(): Promise<PaisDto[]> {
  return unwrapResponse(
    apiClient.get<ApiResponse<PaisDto[]>>('/catalogos/paises'),
  );
}

export async function getEspecialidadesApi(
  soloActivas = true,
): Promise<EspecialidadDto[]> {
  return unwrapResponse(
    apiClient.get<ApiResponse<EspecialidadDto[]>>('/catalogos/especialidades', {
      params: { soloActivas },
    }),
  );
}

export async function getEstadosTurnoApi(): Promise<CatalogoGenericoDto[]> {
  return unwrapResponse(
    apiClient.get<ApiResponse<CatalogoGenericoDto[]>>(
      '/catalogos/estados-turno',
    ),
  );
}

export async function getConceptosPagoApi(): Promise<CatalogoGenericoDto[]> {
  return unwrapResponse(
    apiClient.get<ApiResponse<CatalogoGenericoDto[]>>(
      '/catalogos/conceptos-pago',
    ),
  );
}

export async function getEstadosPagoApi(): Promise<CatalogoGenericoDto[]> {
  return unwrapResponse(
    apiClient.get<ApiResponse<CatalogoGenericoDto[]>>(
      '/catalogos/estados-pago',
    ),
  );
}

export async function createEspecialidadApi(
  payload: CrearEspecialidadDto,
): Promise<EspecialidadDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<EspecialidadDto>>(
      '/catalogos/especialidades',
      payload,
    ),
  );
}
