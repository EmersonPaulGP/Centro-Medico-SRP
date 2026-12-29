import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { endOfMonth, startOfMonth } from 'date-fns';
import { CreditCard, Printer, RotateCcw } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DataTable,
  PageHeader,
  PagoEstadoBadge,
  Pagination,
} from '@/components/shared';
import {
  useConceptosPagoQuery,
  useEstadosPagoQuery,
} from '@/features/catalogos';
import { PacienteSearchSelect } from '@/features/pacientes';
import { formatCurrency } from '@/lib/currency';
import {
  formatDateTime,
  toDateOnlyString,
  toDayEndIso,
  toDayStartIso,
} from '@/lib/date';
import { PagosSubtotalBanner } from '@/features/pagos/components/PagosSubtotalBanner';
import { RegistrarPagoDialog } from '@/features/pagos/components/RegistrarPagoDialog';
import { usePagosQuery } from '@/features/pagos/hooks/use-pagos';
import type {
  PagoDetalleDto,
  PagoFiltroDto,
} from '@/features/pagos/types/pagos';

type DatePreset = 'hoy' | 'mes' | 'todos' | 'custom';

const ALL_VALUE = '__ALL__';

function getPresetRange(preset: Exclude<DatePreset, 'custom' | 'todos'>): {
  desde: string;
  hasta: string;
} {
  const today = new Date();
  if (preset === 'hoy') {
    const str = toDateOnlyString(today);
    return { desde: str, hasta: str };
  }
  return {
    desde: toDateOnlyString(startOfMonth(today)),
    hasta: toDateOnlyString(endOfMonth(today)),
  };
}

export function PagosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawIdTurno = searchParams.get('idTurno');
  const idTurnoParam =
    rawIdTurno && Number(rawIdTurno) > 0 ? Number(rawIdTurno) : undefined;

  const rawIdPaciente = searchParams.get('idPaciente');
  const idPaciente =
    rawIdPaciente && Number(rawIdPaciente) > 0
      ? Number(rawIdPaciente)
      : undefined;

  const [registrarOpen, setRegistrarOpen] = useState(() =>
    Boolean(idPaciente && idTurnoParam),
  );

  useEffect(() => {
    if (idPaciente && idTurnoParam) {
      setRegistrarOpen(true);
    }
  }, [idPaciente, idTurnoParam]);

  const rawPreset = searchParams.get('preset') as DatePreset | null;
  const rawDesde = searchParams.get('desde') ?? '';
  const rawHasta = searchParams.get('hasta') ?? '';

  const activePreset: DatePreset = useMemo(() => {
    if (rawPreset === 'todos') {
      return 'todos';
    }
    if (
      rawPreset === 'hoy' ||
      rawPreset === 'mes' ||
      rawPreset === 'custom'
    ) {
      return rawPreset;
    }
    if (rawDesde || rawHasta) {
      return 'custom';
    }
    return 'hoy';
  }, [rawPreset, rawDesde, rawHasta]);

  const { desdeDate, hastaDate } = useMemo(() => {
    if (activePreset === 'todos') {
      return { desdeDate: '', hastaDate: '' };
    }
    if (activePreset === 'custom') {
      return { desdeDate: rawDesde, hastaDate: rawHasta };
    }
    const range = getPresetRange(activePreset);
    return {
      desdeDate: rawDesde || range.desde,
      hastaDate: rawHasta || range.hasta,
    };
  }, [activePreset, rawDesde, rawHasta]);

  const rawIdConcepto = searchParams.get('idConcepto');
  const idConcepto =
    rawIdConcepto !== null &&
    rawIdConcepto !== '' &&
    !Number.isNaN(Number(rawIdConcepto))
      ? Number(rawIdConcepto)
      : undefined;

  const rawIdEstado = searchParams.get('idEstado');
  const idEstado =
    rawIdEstado !== null &&
    rawIdEstado !== '' &&
    !Number.isNaN(Number(rawIdEstado))
      ? Number(rawIdEstado)
      : undefined;

  const pagina = Math.max(1, Number(searchParams.get('pagina')) || 1);
  const registrosPorPagina = Math.max(
    1,
    Number(searchParams.get('registrosPorPagina')) || 20,
  );

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>, resetPage = true) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(updates)) {
            if (value === undefined || value === '') {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          }
          if (resetPage) {
            next.set('pagina', '1');
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const applyPreset = (preset: Exclude<DatePreset, 'custom'>) => {
    if (preset === 'todos') {
      updateParams({
        preset: 'todos',
        desde: undefined,
        hasta: undefined,
      });
      return;
    }
    const range = getPresetRange(preset);
    updateParams({
      preset,
      desde: range.desde,
      hasta: range.hasta,
    });
  };

  const filtro = useMemo<PagoFiltroDto>(
    () => ({
      idPaciente,
      idConcepto,
      idEstado,
      desde: desdeDate ? toDayStartIso(desdeDate) : undefined,
      hasta: hastaDate ? toDayEndIso(hastaDate) : undefined,
      pagina,
      registrosPorPagina,
    }),
    [
      idPaciente,
      idConcepto,
      idEstado,
      desdeDate,
      hastaDate,
      pagina,
      registrosPorPagina,
    ],
  );

  const { data: conceptos } = useConceptosPagoQuery();
  const { data: estados } = useEstadosPagoQuery();
  const { data, isLoading, isFetching, error, refetch } = usePagosQuery(filtro);

  const items = useMemo(() => data?.items ?? [], [data?.items]);

  const columns = useMemo<ColumnDef<PagoDetalleDto>[]>(
    () => [
      {
        accessorKey: 'fecha',
        header: 'Fecha y hora',
        cell: ({ row }) => (
          <span className="text-sm text-slate-900 tabular-nums">
            {formatDateTime(row.original.fecha)}
          </span>
        ),
      },
      {
        accessorKey: 'pacienteNombreCompleto',
        header: 'Paciente',
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="min-w-0">
              <Link
                to={`/pacientes/${p.idPaciente}`}
                className="font-medium text-slate-900 hover:text-sky-600 hover:underline"
              >
                {p.pacienteNombreCompleto}
              </Link>
              <p className="text-xs text-slate-500 tabular-nums">
                DNI {p.pacienteDni}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: 'conceptoDescripcion',
        header: 'Concepto',
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-medium text-slate-800">
                  {p.conceptoDescripcion}
                </span>
                {p.idTurno ? (
                  <Badge
                    variant="outline"
                    className="border-sky-200 bg-sky-50 text-sky-700 tabular-nums"
                  >
                    Turno #{p.idTurno}
                  </Badge>
                ) : null}
              </div>
              {p.observacion?.trim() ? (
                <p
                  className="max-w-[240px] truncate text-xs text-slate-500"
                  title={p.observacion}
                >
                  {p.observacion}
                </p>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: 'metodoPago',
        header: 'Método',
        cell: ({ row }) => (
          <span className="text-sm text-slate-700">
            {row.original.metodoPago || '—'}
          </span>
        ),
      },
      {
        accessorKey: 'idEstado',
        header: 'Estado',
        cell: ({ row }) => (
          <PagoEstadoBadge
            idEstado={row.original.idEstado}
            descripcion={row.original.estadoDescripcion}
          />
        ),
      },
      {
        accessorKey: 'monto',
        header: () => <div className="text-right">Monto</div>,
        cell: ({ row }) => (
          <div className="text-right font-semibold text-slate-900 tabular-nums">
            {formatCurrency(row.original.monto)}
          </div>
        ),
      },
      {
        id: 'acciones',
        header: () => <span className="sr-only">Acciones</span>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button asChild variant="outline" size="sm">
              <Link to={`/pagos/${row.original.idPago}/comprobante`}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Comprobante
              </Link>
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  const hasExtraFilters = Boolean(
    idPaciente !== undefined ||
      idConcepto !== undefined ||
      idEstado !== undefined ||
      activePreset !== 'hoy',
  );

  const clearAllFilters = () => {
    const hoyRange = getPresetRange('hoy');
    updateParams({
      preset: 'hoy',
      desde: hoyRange.desde,
      hasta: hoyRange.hasta,
      idPaciente: undefined,
      idConcepto: undefined,
      idEstado: undefined,
      idTurno: undefined,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pagos y Caja"
        description="Registro de cobros médicos, arqueo por rango de fechas y emisión de comprobantes digitales."
        actions={
          <Button type="button" onClick={() => setRegistrarOpen(true)}>
            <CreditCard aria-hidden="true" />
            Registrar cobro
          </Button>
        }
      />

      <Card>
        <CardContent className="space-y-4 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-xs font-medium text-slate-500">
                Rango rápido:
              </span>
              {(
                [
                  { key: 'hoy', label: 'Hoy' },
                  { key: 'mes', label: 'Este mes' },
                  { key: 'todos', label: 'Todos' },
                ] as const
              ).map((preset) => (
                <Button
                  key={preset.key}
                  type="button"
                  size="sm"
                  variant={activePreset === preset.key ? 'default' : 'outline'}
                  className="h-8 px-3 text-xs"
                  onClick={() => applyPreset(preset.key)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>

            {data ? (
              <Badge variant="outline" className="tabular-nums">
                Total registros en rango: {data.totalRegistros}
              </Badge>
            ) : null}
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[150px_150px_1fr_200px_170px_auto] lg:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="pagos-desde" className="text-xs text-slate-600">
                Desde
              </Label>
              <Input
                id="pagos-desde"
                type="date"
                value={desdeDate}
                className="h-10 tabular-nums"
                onChange={(e) =>
                  updateParams({
                    preset: 'custom',
                    desde: e.target.value || undefined,
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pagos-hasta" className="text-xs text-slate-600">
                Hasta
              </Label>
              <Input
                id="pagos-hasta"
                type="date"
                value={hastaDate}
                className="h-10 tabular-nums"
                onChange={(e) =>
                  updateParams({
                    preset: 'custom',
                    hasta: e.target.value || undefined,
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pagos-paciente" className="text-xs text-slate-600">
                Paciente
              </Label>
              <PacienteSearchSelect
                id="pagos-paciente"
                value={idPaciente}
                onValueChange={(nextId) =>
                  updateParams({
                    idPaciente: nextId !== undefined ? String(nextId) : undefined,
                  })
                }
                placeholder="Todos los pacientes…"
                allowClear
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pagos-concepto" className="text-xs text-slate-600">
                Concepto
              </Label>
              <Select
                value={idConcepto !== undefined ? String(idConcepto) : ALL_VALUE}
                onValueChange={(val) =>
                  updateParams({
                    idConcepto: val === ALL_VALUE ? undefined : val,
                  })
                }
              >
                <SelectTrigger id="pagos-concepto">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_VALUE}>Todos los conceptos</SelectItem>
                  {(conceptos ?? []).map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.descripcion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pagos-estado" className="text-xs text-slate-600">
                Estado
              </Label>
              <Select
                value={idEstado !== undefined ? String(idEstado) : ALL_VALUE}
                onValueChange={(val) =>
                  updateParams({
                    idEstado: val === ALL_VALUE ? undefined : val,
                  })
                }
              >
                <SelectTrigger id="pagos-estado">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_VALUE}>Todos los estados</SelectItem>
                  {(estados ?? []).map((e) => (
                    <SelectItem key={e.id} value={String(e.id)}>
                      {e.descripcion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              {hasExtraFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-10"
                  onClick={clearAllFilters}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Restablecer
                </Button>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <PagosSubtotalBanner items={items} />

      <DataTable
        columns={columns}
        data={items}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        emptyTitle="No se encontraron pagos"
        emptyDescription="No hay cobros registrados que coincidan con el rango de fechas y filtros aplicados."
        emptyAction={
          <div className="flex flex-wrap items-center justify-center gap-2">
            {activePreset !== 'todos' ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => applyPreset('todos')}
              >
                Ver todo el historial
              </Button>
            ) : null}
            <Button
              type="button"
              size="sm"
              onClick={() => setRegistrarOpen(true)}
            >
              <CreditCard aria-hidden="true" />
              Registrar cobro
            </Button>
          </div>
        }
      />

      {data && data.totalRegistros > 0 ? (
        <Pagination
          paginaActual={data.paginaActual}
          totalPaginas={data.totalPaginas}
          totalRegistros={data.totalRegistros}
          registrosPorPagina={data.registrosPorPagina}
          onPageChange={(nextPage) =>
            updateParams({ pagina: String(nextPage) }, false)
          }
          onPageSizeChange={(size) =>
            updateParams({ registrosPorPagina: String(size) }, true)
          }
          disabled={isFetching}
        />
      ) : null}

      <RegistrarPagoDialog
        open={registrarOpen}
        onOpenChange={(open) => {
          setRegistrarOpen(open);
          if (!open && idTurnoParam) {
            updateParams({ idTurno: undefined }, false);
          }
        }}
        defaultPacienteId={idPaciente}
        defaultTurnoId={idTurnoParam ?? null}
      />
    </div>
  );
}
