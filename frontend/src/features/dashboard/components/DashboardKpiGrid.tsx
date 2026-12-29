import {
  CalendarCheck2,
  CircleDollarSign,
  Percent,
  Users,
} from 'lucide-react';
import { ErrorState, KpiCard } from '@/components/shared';
import { useDashboardResumenQuery } from '@/features/dashboard/hooks/use-dashboard';
import { formatCurrency } from '@/lib/currency';

function getCancelacionMeta(tasa: number): {
  variant: 'success' | 'warning' | 'danger';
  subtitle: string;
} {
  if (tasa < 10) {
    return {
      variant: 'success',
      subtitle: 'Nivel saludable (< 10%)',
    };
  }
  if (tasa <= 20) {
    return {
      variant: 'warning',
      subtitle: 'Atención moderada (10%–20%)',
    };
  }
  return {
    variant: 'danger',
    subtitle: 'Nivel elevado (> 20%)',
  };
}

export function DashboardKpiGrid() {
  const { data, isLoading, error, refetch } = useDashboardResumenQuery();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Turnos de hoy" value="—" subtitle="Cargando…" isLoading />
        <KpiCard
          title="Facturación del mes"
          value="—"
          subtitle="Cargando…"
          isLoading
        />
        <KpiCard
          title="Pacientes activos"
          value="—"
          subtitle="Cargando…"
          isLoading
        />
        <KpiCard
          title="Tasa de cancelación (mes)"
          value="—"
          subtitle="Cargando…"
          isLoading
        />
      </div>
    );
  }

  if (error && !data) {
    return (
      <ErrorState
        title="No se pudieron cargar los indicadores KPI"
        message={error.message}
        onRetry={() => void refetch()}
      />
    );
  }

  if (!data) {
    return null;
  }

  const cancelacionMeta = getCancelacionMeta(data.tasaCancelacionMes);

  return (
    <section
      aria-label="Indicadores clave del centro médico"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      <KpiCard
        title="Turnos de hoy"
        value={data.turnosHoyTotal}
        subtitle={`${data.turnosHoyPendientes} pendientes · ${data.turnosHoyRealizados} realizados`}
        icon={CalendarCheck2}
        variant="info"
      />

      <KpiCard
        title="Facturación del mes"
        value={formatCurrency(data.facturacionMesActual)}
        subtitle="Cobros aprobados del mes corriente"
        icon={CircleDollarSign}
        variant="success"
      />

      <KpiCard
        title="Pacientes activos"
        value={data.pacientesActivosTotal}
        subtitle="Padrón habilitado actualmente"
        icon={Users}
        variant="default"
      />

      <KpiCard
        title="Tasa de cancelación (mes)"
        value={`${data.tasaCancelacionMes.toFixed(2)}%`}
        subtitle={cancelacionMeta.subtitle}
        icon={Percent}
        variant={cancelacionMeta.variant}
      />
    </section>
  );
}
