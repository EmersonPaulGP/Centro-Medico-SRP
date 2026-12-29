import { useState } from 'react';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Clock, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/shared';
import { useAuth } from '@/features/auth';
import { DashboardKpiGrid } from '@/features/dashboard/components/DashboardKpiGrid';
import { ProximosTurnosCard } from '@/features/dashboard/components/ProximosTurnosCard';
import { RecaudacionMensualChart } from '@/features/dashboard/components/RecaudacionMensualChart';
import { TurnosEspecialidadChart } from '@/features/dashboard/components/TurnosEspecialidadChart';
import { dashboardKeys } from '@/features/dashboard/hooks/use-dashboard';
import { cn } from '@/lib/utils';

export function DashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [lastUpdatedAt, setLastUpdatedAt] = useState<Date>(() => new Date());

  const activeFetches = useIsFetching({ queryKey: dashboardKeys.all });
  const isRefreshing = activeFetches > 0;

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
    setLastUpdatedAt(new Date());
  };

  const title = user?.nombre ? `Hola, ${user.nombre}` : 'Dashboard Ejecutivo';
  const lastUpdatedLabel = format(lastUpdatedAt, 'HH:mm:ss', { locale: es });

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description="Panel ejecutivo de indicadores diarios, demanda por especialidad, recaudación y próximos turnos."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <span
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums"
              title="Hora de última actualización de métricas"
            >
              <Clock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Actualizado {lastUpdatedLabel}
            </span>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isRefreshing}
              onClick={() => void handleRefresh()}
            >
              <RefreshCw
                className={cn('h-4 w-4', isRefreshing && 'animate-spin')}
                aria-hidden="true"
              />
              Actualizar métricas
            </Button>
          </div>
        }
      />

      <DashboardKpiGrid />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RecaudacionMensualChart />
        </div>
        <div className="xl:col-span-5">
          <TurnosEspecialidadChart />
        </div>
      </div>

      <ProximosTurnosCard />
    </div>
  );
}
