import { Activity, CheckCircle2, RefreshCw, ServerOff } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { API_BASE_URL } from '@/lib/api-client';
import { formatDateTime } from '@/lib/date';
import { useHealthQuery } from '@/lib/health-api';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Centro Médico SRP';

export function SetupStatusPage() {
  const { data, error, isLoading, isFetching, refetch } = useHealthQuery();

  const isHealthy = Boolean(data && data.status.toLowerCase() === 'healthy');

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="mb-3 flex items-center justify-between">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white">
              <Activity className="h-6 w-6" aria-hidden="true" />
            </div>
            <Badge variant={isLoading ? 'secondary' : isHealthy ? 'success' : 'destructive'}>
              {isLoading ? 'Verificando…' : isHealthy ? 'API Conectada' : 'Sin conexión'}
            </Badge>
          </div>
          <CardTitle className="text-xl">{APP_NAME}</CardTitle>
          <CardDescription>
            Arquitectura base inicializada correctamente. Verificación de
            conectividad contra el backend RESTful (.NET 8).
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Endpoint de salud
            </p>
            <p className="mt-1 font-mono text-xs text-slate-800 break-all">
              GET {API_BASE_URL}/health
            </p>
          </div>

          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ) : isHealthy && data ? (
            <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium">Servicio y base de datos operativos</p>
                <p className="text-xs text-emerald-800">
                  Estado: <span className="font-semibold">{data.status}</span> ·
                  Base de datos:{' '}
                  <span className="font-semibold">{data.database}</span>
                </p>
                <p className="text-xs text-emerald-700 tabular-nums">
                  Verificado: {formatDateTime(data.timestamp)}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <ServerOff
                className="mt-0.5 h-5 w-5 shrink-0 text-rose-600"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-medium">No se pudo verificar la API</p>
                <p className="text-xs text-rose-800">
                  {error instanceof Error
                    ? error.message
                    : 'Verificá que CentroMedico.Api y SQL Server estén en ejecución.'}
                </p>
              </div>
            </div>
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Feature 001 · Setup y Arquitectura Base
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw
              className={isFetching ? 'h-4 w-4 animate-spin' : 'h-4 w-4'}
              aria-hidden="true"
            />
            Reintentar
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
