import axios, { type AxiosResponse } from 'axios';
import type { ApiResponse } from '@/types/api';
import { ApiNormalizedError, normalizeApiError } from '@/lib/api-error';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ||
  'http://localhost:5235/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

type AuthTokenProvider = () => string | null;
type UnauthorizedHandler = () => void;

let authTokenProvider: AuthTokenProvider = () => null;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Permite que la capa de autenticación (Feature 002) inyecte el token JWT
 * sin generar dependencias circulares con api-client.
 */
export function setAuthTokenProvider(provider: AuthTokenProvider): void {
  authTokenProvider = provider;
}

/**
 * Permite que la capa de autenticación registre el manejador global ante 401.
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

apiClient.interceptors.request.use((config) => {
  const token = authTokenProvider();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    const normalized = normalizeApiError(error);
    const requestUrl = axios.isAxiosError(error) ? error.config?.url ?? '' : '';

    if (
      normalized.status === 401 &&
      !requestUrl.includes('/auth/login') &&
      unauthorizedHandler
    ) {
      unauthorizedHandler();
    }

    return Promise.reject(normalized);
  },
);

/**
 * Desempaqueta respuestas estándar ApiResponse<T> y soporta HTTP 204 No Content.
 */
export async function unwrapResponse<T>(
  request: Promise<AxiosResponse<ApiResponse<T> | ''>>,
): Promise<T> {
  try {
    const response = await request;

    if (response.status === 204 || response.data === '') {
      return undefined as T;
    }

    const envelope = response.data;
    if (!envelope.success) {
      throw new ApiNormalizedError({
        status: response.status,
        message: envelope.message || 'No se pudo completar la operación.',
        raw: envelope,
      });
    }

    return envelope.data as T;
  } catch (error) {
    throw normalizeApiError(error);
  }
}
