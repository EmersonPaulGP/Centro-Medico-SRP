import { RefreshCw } from 'lucide-react';
import { useHealthQuery } from '@/lib/health-api';
import { ApiNormalizedError } from '@/lib/api-error';
import { cn } from '@/lib/utils';

export function ApiHealthBadge() {
  const { data, error, isLoading, isFetching, refetch } = useHealthQuery();

  const isHealthy = Boolean(data && data.status.toLowerCase() === 'healthy');
  const isDbDown = error instanceof ApiNormalizedError && error.status === 503;

  const dotClass = isLoading
    ? 'bg-slate-400 animate-pulse'
    : isHealthy
      ? 'bg-emerald-500'
      : 'bg-rose-500';

  const label = isLoading
    ? 'Verificando estado de la API…'
    : isHealthy
      ? 'API operativa'
      : isDbDown
        ? 'API sin conexión a BD'
        : 'API sin conexión';

  return (
    <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
      <span
        className={cn('inline-block h-2 w-2 rounded-full', dotClass)}
        aria-hidden="true"
      />
      <span>{label}</span>
      {!isLoading && !isHealthy ? (
        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center gap-1 font-medium text-sky-600 hover:text-sky-700 disabled:opacity-50"
          aria-label="Reintentar verificación de salud de la API"
        >
          <RefreshCw
            className={cn('h-3 w-3', isFetching && 'animate-spin')}
            aria-hidden="true"
          />
          Reintentar
        </button>
      ) : null}
    </div>
  );
}
