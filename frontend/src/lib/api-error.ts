import axios from 'axios';
import type { ApiErrorItem, ApiResponse } from '@/types/api';

export class ApiNormalizedError extends Error {
  readonly status?: number;
  readonly fieldErrors: Record<string, string>;
  readonly isNetworkError: boolean;
  readonly raw?: unknown;

  constructor(options: {
    message: string;
    status?: number;
    fieldErrors?: Record<string, string>;
    isNetworkError?: boolean;
    raw?: unknown;
  }) {
    super(options.message);
    this.name = 'ApiNormalizedError';
    this.status = options.status;
    this.fieldErrors = options.fieldErrors ?? {};
    this.isNetworkError = options.isNetworkError ?? false;
    this.raw = options.raw;
  }
}

/**
 * Convierte nombres de campo de FluentValidation (ej. "IdEspecialidad",
 * "Especialidades[0].IdEspecialidad") a la convención camelCase de React Hook Form.
 */
export function normalizeFieldName(field: string): string {
  return field
    .trim()
    .replace(/^\$\.?/, '')
    .replace(/\[(\d+)\]/g, '.$1')
    .split('.')
    .filter(Boolean)
    .map((segment) =>
      /^\d+$/.test(segment)
        ? segment
        : segment.charAt(0).toLowerCase() + segment.slice(1),
    )
    .join('.');
}

function isApiResponseEnvelope(data: unknown): data is ApiResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'success' in data &&
    typeof (data as { success: unknown }).success === 'boolean' &&
    'message' in data
  );
}

interface ProblemDetailsShape {
  title?: string;
  detail?: string;
  errors?: Record<string, string[]>;
}

function isProblemDetails(data: unknown): data is ProblemDetailsShape {
  return (
    typeof data === 'object' &&
    data !== null &&
    ('title' in data ||
      ('errors' in data &&
        typeof (data as { errors: unknown }).errors === 'object' &&
        !Array.isArray((data as { errors: unknown }).errors)))
  );
}

function buildFieldErrors(items?: ApiErrorItem[]): Record<string, string> {
  if (!items?.length) {
    return {};
  }

  return items.reduce<Record<string, string>>((acc, item) => {
    const key = normalizeFieldName(item.field || 'request');
    if (key && !acc[key]) {
      acc[key] = item.message;
    }
    return acc;
  }, {});
}

export function normalizeApiError(error: unknown): ApiNormalizedError {
  if (error instanceof ApiNormalizedError) {
    return error;
  }

  if (axios.isAxiosError(error)) {
    const response = error.response;

    if (!response) {
      return new ApiNormalizedError({
        message:
          'No se pudo conectar con el servidor. Verificá que la API esté en ejecución.',
        isNetworkError: true,
        raw: error,
      });
    }

    const { status, data } = response;

    if (isApiResponseEnvelope(data)) {
      return new ApiNormalizedError({
        status,
        message: data.message || defaultMessageForStatus(status),
        fieldErrors: buildFieldErrors(data.errors),
        raw: data,
      });
    }

    if (isProblemDetails(data)) {
      const fieldErrors: Record<string, string> = {};
      if (data.errors) {
        for (const [key, messages] of Object.entries(data.errors)) {
          if (Array.isArray(messages) && messages.length > 0) {
            fieldErrors[normalizeFieldName(key)] = messages[0];
          }
        }
      }

      return new ApiNormalizedError({
        status,
        message: data.detail || data.title || defaultMessageForStatus(status),
        fieldErrors,
        raw: data,
      });
    }

    return new ApiNormalizedError({
      status,
      message: defaultMessageForStatus(status),
      raw: data,
    });
  }

  if (error instanceof Error) {
    return new ApiNormalizedError({
      message: error.message || 'Ocurrió un error inesperado.',
      raw: error,
    });
  }

  return new ApiNormalizedError({
    message: 'Ocurrió un error inesperado.',
    raw: error,
  });
}

function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'La solicitud no pudo procesarse por una regla de negocio o dato inválido.';
    case 401:
      return 'Tu sesión ha expirado. Iniciá sesión nuevamente.';
    case 403:
      return 'No tenés permisos suficientes para realizar esta acción.';
    case 404:
      return 'El recurso solicitado no fue encontrado.';
    case 422:
      return 'Uno o más campos contienen errores de validación.';
    case 503:
      return 'El servicio o la base de datos no se encuentran disponibles en este momento.';
    default:
      return status >= 500
        ? 'Ocurrió un error inesperado en el servidor. Intentá nuevamente.'
        : 'No se pudo completar la operación solicitada.';
  }
}
