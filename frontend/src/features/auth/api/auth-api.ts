import { apiClient, unwrapResponse } from '@/lib/api-client';
import type { ApiResponse } from '@/types/api';
import type {
  LoginRequestDto,
  LoginResponseDto,
  UsuarioPerfilDto,
} from '@/features/auth/types/auth';

export const authKeys = {
  all: ['auth'] as const,
  me: () => [...authKeys.all, 'me'] as const,
};

export async function loginApi(
  payload: LoginRequestDto,
): Promise<LoginResponseDto> {
  return unwrapResponse(
    apiClient.post<ApiResponse<LoginResponseDto>>('/auth/login', payload),
  );
}

export async function getMeApi(): Promise<UsuarioPerfilDto> {
  return unwrapResponse(
    apiClient.get<ApiResponse<UsuarioPerfilDto>>('/auth/me'),
  );
}
