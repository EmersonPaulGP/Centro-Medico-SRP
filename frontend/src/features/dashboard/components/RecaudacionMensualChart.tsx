import { useMemo, useState } from 'react';
import { Loader2, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/shared';
import { useRecaudacionMensualQuery } from '@/features/dashboard/hooks/use-dashboard';
import type { RecaudacionMensualDto } from '@/features/dashboard/types/dashboard';
import { formatCurrency } from '@/lib/currency';

interface RecaudacionChartDatum extends RecaudacionMensualDto {
  mesCorto: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: RecaudacionChartDatum;
  }>;
}

function RecaudacionTooltip({ active, payload }: CustomTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-900">
        {item.mesNombre} {item.anio}
      </p>
      <p className="mt-1 text-slate-600">
        Recaudado:{' '}
        <span className="font-semibold text-sky-700 tabular-nums">
          {formatCurrency(item.totalRecaudado)}
        </span>
      </p>
    </div>
  );
}

function formatAxisCurrency(value: number): string {
  if (!Number.isFinite(value) || value === 0) {
    return '$0';
  }
  if (Math.abs(value) >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(value) >= 1_000) {
    return `$${Math.round(value / 1_000)}k`;
  }
  return `$${Math.round(value)}`;
}

export function RecaudacionMensualChart() {
  const currentYear = new Date().getFullYear();
  const [anio, setAnio] = useState<number>(currentYear);

  const yearOptions = useMemo(
    () => Array.from({ length: 5 }, (_, index) => currentYear - index),
    [currentYear],
  );

  const { data, isLoading, isFetching, error, refetch } =
    useRecaudacionMensualQuery(anio);

  const chartData = useMemo<RecaudacionChartDatum[]>(
    () =>
      (data ?? []).map((item) => ({
        ...item,
        mesCorto: item.mesNombre.slice(0, 3),
      })),
    [data],
  );

  const totalAnual = useMemo(
    () => chartData.reduce((acc, item) => acc + item.totalRecaudado, 0),
    [chartData],
  );

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-col gap-3 space-y-0 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Recaudación mensual
            </CardTitle>
            {isFetching && !isLoading ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-sky-600"
                aria-label="Actualizando recaudación"
              />
            ) : null}
          </div>
          <CardDescription>
            {data ? (
              <>
                Total anual ({anio}):{' '}
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(totalAnual)}
                </span>
              </>
            ) : (
              'Ingresos aprobados mes a mes'
            )}
          </CardDescription>
        </div>

        <div className="w-full sm:w-32">
          <Select
            value={String(anio)}
            onValueChange={(value) => setAnio(Number(value))}
          >
            <SelectTrigger aria-label="Seleccionar año de recaudación" className="h-9">
              <SelectValue placeholder="Año" />
            </SelectTrigger>
            <SelectContent>
              {yearOptions.map((yearOption) => (
                <SelectItem key={yearOption} value={String(yearOption)}>
                  {yearOption}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="flex-1 pt-0">
        {isLoading ? (
          <Skeleton className="h-[300px] w-full rounded-lg" />
        ) : error && !data ? (
          <ErrorState
            title="No se pudo cargar la recaudación mensual"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : chartData.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="Sin datos de recaudación"
            description={`No hay información mensual disponible para el año ${anio}.`}
          />
        ) : (
          <div className="space-y-2">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
                  <XAxis
                    dataKey="mesCorto"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={62}
                    tick={{ fill: '#64748b', fontSize: 12 }}
                    tickFormatter={formatAxisCurrency}
                  />
                  <Tooltip
                    content={<RecaudacionTooltip />}
                    cursor={{ fill: '#f1f5f9' }}
                  />
                  <Bar
                    dataKey="totalRecaudado"
                    name="Recaudación"
                    fill="#0284c7"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={40}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {totalAnual === 0 ? (
              <p className="text-center text-xs text-slate-500">
                No se registraron cobros aprobados durante el año {anio}.
              </p>
            ) : null}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
