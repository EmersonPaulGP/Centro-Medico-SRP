import { useMemo, useState } from 'react';
import { BarChart3, Info, Loader2, PieChart as PieChartIcon } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '@/components/ui/button';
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
import { useTurnosPorEspecialidadQuery } from '@/features/dashboard/hooks/use-dashboard';
import type { TurnosPorEspecialidadDto } from '@/features/dashboard/types/dashboard';

const ALL_VALUE = '__ALL__';

const CHART_COLORS = [
  '#0284c7',
  '#059669',
  '#6366f1',
  '#d97706',
  '#0d9488',
  '#e11d48',
  '#8b5cf6',
  '#64748b',
] as const;

const MESES = [
  { value: 1, label: 'Enero' },
  { value: 2, label: 'Febrero' },
  { value: 3, label: 'Marzo' },
  { value: 4, label: 'Abril' },
  { value: 5, label: 'Mayo' },
  { value: 6, label: 'Junio' },
  { value: 7, label: 'Julio' },
  { value: 8, label: 'Agosto' },
  { value: 9, label: 'Septiembre' },
  { value: 10, label: 'Octubre' },
  { value: 11, label: 'Noviembre' },
  { value: 12, label: 'Diciembre' },
] as const;

type ChartMode = 'bar' | 'donut';

interface EspecialidadTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload?: TurnosPorEspecialidadDto;
  }>;
}

function EspecialidadTooltip({ active, payload }: EspecialidadTooltipProps) {
  const item = payload?.[0]?.payload;
  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-900">{item.especialidad}</p>
      <p className="mt-1 text-slate-600 tabular-nums">
        Turnos:{' '}
        <span className="font-semibold text-slate-900">{item.totalTurnos}</span>{' '}
        ({item.porcentaje.toFixed(2)}%)
      </p>
    </div>
  );
}

function truncateLabel(value: string, max = 18): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export function TurnosEspecialidadChart() {
  const currentYear = new Date().getFullYear();
  const [mes, setMes] = useState<number | undefined>(undefined);
  const [anio, setAnio] = useState<number | undefined>(undefined);
  const [chartMode, setChartMode] = useState<ChartMode>('bar');

  const yearOptions = useMemo(
    () => Array.from({ length: 5 }, (_, index) => currentYear - index),
    [currentYear],
  );

  const { data, isLoading, isFetching, error, refetch } =
    useTurnosPorEspecialidadQuery(mes, anio);

  const items = data ?? [];

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="space-y-3 pb-4">
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-semibold text-slate-900">
                Turnos por especialidad
              </CardTitle>
              {isFetching && !isLoading ? (
                <Loader2
                  className="h-3.5 w-3.5 animate-spin text-sky-600"
                  aria-label="Actualizando distribución"
                />
              ) : null}
            </div>
            <CardDescription>
              Distribución de demanda según especialidades médicas
            </CardDescription>
          </div>

          <div
            className="inline-flex shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-0.5"
            role="group"
            aria-label="Tipo de gráfico"
          >
            <Button
              type="button"
              size="sm"
              variant={chartMode === 'bar' ? 'default' : 'ghost'}
              className="h-7 px-2 text-xs"
              onClick={() => setChartMode('bar')}
              aria-pressed={chartMode === 'bar'}
            >
              <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Barras</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant={chartMode === 'donut' ? 'default' : 'ghost'}
              className="h-7 px-2 text-xs"
              onClick={() => setChartMode('donut')}
              aria-pressed={chartMode === 'donut'}
            >
              <PieChartIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Dona</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Select
            value={mes !== undefined ? String(mes) : ALL_VALUE}
            onValueChange={(value) =>
              setMes(value === ALL_VALUE ? undefined : Number(value))
            }
          >
            <SelectTrigger aria-label="Filtrar por mes" className="h-9">
              <SelectValue placeholder="Todos los meses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Todos los meses</SelectItem>
              {MESES.map((m) => (
                <SelectItem key={m.value} value={String(m.value)}>
                  {m.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={anio !== undefined ? String(anio) : ALL_VALUE}
            onValueChange={(value) =>
              setAnio(value === ALL_VALUE ? undefined : Number(value))
            }
          >
            <SelectTrigger aria-label="Filtrar por año" className="h-9">
              <SelectValue placeholder="Todos los años" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_VALUE}>Todos los años</SelectItem>
              {yearOptions.map((yearOption) => (
                <SelectItem key={yearOption} value={String(yearOption)}>
                  {yearOption}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-0">
        {isLoading ? (
          <Skeleton className="h-[260px] w-full rounded-lg" />
        ) : error && !data ? (
          <ErrorState
            title="No se pudo cargar la distribución por especialidad"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No hay turnos registrados para el período seleccionado"
            description="Probá seleccionando otro mes o año para visualizar la demanda por especialidad."
          />
        ) : (
          <>
            <div className="h-[230px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {chartMode === 'bar' ? (
                  <BarChart
                    data={items}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#e2e8f0"
                    />
                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <YAxis
                      type="category"
                      dataKey="especialidad"
                      width={118}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: '#334155', fontSize: 12 }}
                      tickFormatter={(value: string) => truncateLabel(value, 16)}
                    />
                    <Tooltip
                      content={<EspecialidadTooltip />}
                      cursor={{ fill: '#f1f5f9' }}
                    />
                    <Bar
                      dataKey="totalTurnos"
                      radius={[0, 6, 6, 0]}
                      maxBarSize={24}
                    >
                      {items.map((entry, index) => (
                        <Cell
                          key={entry.especialidad}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                ) : (
                  <PieChart>
                    <Pie
                      data={items}
                      dataKey="totalTurnos"
                      nameKey="especialidad"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={88}
                      paddingAngle={2}
                    >
                      {items.map((entry, index) => (
                        <Cell
                          key={entry.especialidad}
                          fill={CHART_COLORS[index % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<EspecialidadTooltip />} />
                  </PieChart>
                )}
              </ResponsiveContainer>
            </div>

            <ul className="max-h-32 space-y-1.5 overflow-y-auto border-t border-slate-100 pt-3 text-xs">
              {items.map((item, index) => (
                <li
                  key={item.especialidad}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="flex min-w-0 items-center gap-2 text-slate-700">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor:
                          CHART_COLORS[index % CHART_COLORS.length],
                      }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.especialidad}</span>
                  </span>
                  <span className="shrink-0 font-medium text-slate-900 tabular-nums">
                    {item.totalTurnos} ({item.porcentaje.toFixed(1)}%)
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="flex items-start gap-1.5 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] leading-relaxed text-slate-500">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>
            Si un médico posee múltiples especialidades, sus turnos se
            contabilizan en cada una de ellas.
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
