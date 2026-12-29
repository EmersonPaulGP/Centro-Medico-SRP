import { QueryClient } from '@tanstack/react-query';
import { ApiNormalizedError } from '@/lib/api-error';

const NON_RETRYABLE_STATUSES = new Set([400, 401, 403, 404, 422]);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (
          error instanceof ApiNormalizedError &&
          error.status !== undefined &&
          NON_RETRYABLE_STATUSES.has(error.status)
        ) {
          return false;
        }
        return failureCount < 1;
      },
    },
    mutations: {
      retry: false,
    },
  },
});
