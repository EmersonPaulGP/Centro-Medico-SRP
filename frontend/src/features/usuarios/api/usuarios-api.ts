import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { UsuarioPerfilDto } from '@/features/auth';
import type { RegistroUsuarioDto } from '@/features/usuarios/types/usuarios';
import type { ApiResponse } from '@/types/api';

export async function registrarUsuarioApi(
  payload: RegistroUsuarioDto,
): Promise<UsuarioPerfilDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<UsuarioPerfilDto>>('/auth/registro', payload),
  );
}
