import { useCallback, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { addDays, endOfWeek, startOfWeek } from 'date-fns';
import {
  CalendarDays,
  CalendarPlus,
  LayoutList,
  RotateCcw,
  Table as TableIcon,
} from 'lucide-react';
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
  Pagination,
  TurnoEstadoBadge,
} from '@/components/shared';
import { useAuth, useAuthStore } from '@/features/auth';
import { useEstadosTurnoQuery } from '@/features/catalogos';
import { MedicoSelect } from '@/features/medicos';
import { PacienteSearchSelect } from '@/features/pacientes';
import { ESTADO_TURNO, ROLES } from '@/lib/constants';
import {
  formatDate,
  toDateOnlyString,
  toDayEndIso,
  toDayStartIso,
} from '@/lib/date';
import { AgendaDiaView } from '@/features/turnos/components/AgendaDiaView';
import { AgendarTurnoDialog } from '@/features/turnos/components/AgendarTurnoDialog';
import { CambiarEstadoTurnoDialog } from '@/features/turnos/components/CambiarEstadoTurnoDialog';
import { CancelarTurnoDialog } from '@/features/turnos/components/CancelarTurnoDialog';
import { TurnoDetailDrawer } from '@/features/turnos/components/TurnoDetailDrawer';
import { TurnoRowActions } from '@/features/turnos/components/TurnoRowActions';
import { useTurnosQuery } from '@/features/turnos/hooks/use-turnos';
import { formatTurnoHora } from '@/features/turnos/lib/turno-rules';
import type {
  TurnoDetalleDto,
  TurnoFiltroAgendaDto,
} from '@/features/turnos/types/turnos';

type DatePreset = 'hoy' | 'manana' | 'semana' | 'todos' | 'custom';
type VistaMode = 'tabla' | 'agenda';

const ALL_STATES_VALUE = '__ALL__';

function getPresetRange(preset: Exclude<DatePreset, 'custom' | 'todos'>): {
  fechaInicio: string;
  fechaFin: string;
} {
  const today = new Date();
  if (preset === 'hoy') {
    const str = toDateOnlyString(today);
    return { fechaInicio: str, fechaFin: str };
  }
  if (preset === 'manana') {
    const str = toDateOnlyString(addDays(today, 1));
    return { fechaInicio: str, fechaFin: str };
  }
  const weekStart = startOfWeek(today, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
  return {
    fechaInicio: toDateOnlyString(weekStart),
    fechaFin: toDateOnlyString(weekEnd),
  };
}

export function TurnosPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { role } = useAuth();
  const medicoIdPreferido = useAuthStore((state) => state.medicoIdPreferido);
  const setMedicoIdPreferido = useAuthStore(
    (state) => state.setMedicoIdPreferido,
  );

  const [agendarOpen, setAgendarOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<TurnoDetalleDto | null>(null);
  const [estadoTarget, setEstadoTarget] = useState<TurnoDetalleDto | null>(null);
  const [cancelarTarget, setCancelarTarget] = useState<TurnoDetalleDto | null>(
    null,
  );

  const rawPreset = searchParams.get('preset') as DatePreset | null;
  const rawFechaInicio = searchParams.get('fechaInicio') ?? '';
  const rawFechaFin = searchParams.get('fechaFin') ?? '';

  // Por defecto al entrar a /turnos sin parámetros de fecha, mostramos "Hoy" (RF-01).
  const activePreset: DatePreset = useMemo(() => {
    if (rawPreset === 'todos') {
      return 'todos';
    }
    if (
      rawPreset === 'hoy' ||
      rawPreset === 'manana' ||
      rawPreset === 'semana' ||
      rawPreset === 'custom'
    ) {
      return rawPreset;
    }
    if (rawFechaInicio || rawFechaFin) {
      return 'custom';
    }
    return 'hoy';
  }, [rawPreset, rawFechaInicio, rawFechaFin]);

  const { fechaInicioDate, fechaFinDate } = useMemo(() => {
    if (activePreset === 'todos') {
      return { fechaInicioDate: '', fechaFinDate: '' };
    }
    if (activePreset === 'custom') {
      return { fechaInicioDate: rawFechaInicio, fechaFinDate: rawFechaFin };
    }
    const range = getPresetRange(activePreset);
    return {
      fechaInicioDate: rawFechaInicio || range.fechaInicio,
      fechaFinDate: rawFechaFin || range.fechaFin,
    };
  }, [activePreset, rawFechaInicio, rawFechaFin]);

  const rawIdMedico = searchParams.get('idMedico');
  const idMedico = useMemo(() => {
    if (rawIdMedico !== null) {
      if (rawIdMedico === 'all' || rawIdMedico === '') {
        return undefined;
      }
      const parsed = Number(rawIdMedico);
      return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
    }
    if (role === ROLES.MEDICO && medicoIdPreferido) {
      return medicoIdPreferido;
    }
    return undefined;
  }, [rawIdMedico, role, medicoIdPreferido]);

  const rawIdPaciente = searchParams.get('idPaciente');
  const idPaciente =
    rawIdPaciente && Number(rawIdPaciente) > 0
      ? Number(rawIdPaciente)
      : undefined;

  const rawIdEstado = searchParams.get('idEstado');
  const idEstado =
    rawIdEstado !== null && rawIdEstado !== '' && !Number.isNaN(Number(rawIdEstado))
      ? Number(rawIdEstado)
      : undefined;

  const vista: VistaMode =
    searchParams.get('vista') === 'agenda' ? 'agenda' : 'tabla';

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
        fechaInicio: undefined,
        fechaFin: undefined,
      });
      return;
    }
    const range = getPresetRange(preset);
    updateParams({
      preset,
      fechaInicio: range.fechaInicio,
      fechaFin: range.fechaFin,
    });
  };

  const handleMedicoFilterChange = (nextId: number | undefined) => {
    if (role === ROLES.MEDICO) {
      setMedicoIdPreferido(nextId ?? null);
    }
    updateParams({
      idMedico: nextId !== undefined ? String(nextId) : 'all',
    });
  };

  const filtro = useMemo<TurnoFiltroAgendaDto>(
    () => ({
      idMedico,
      idPaciente,
      fechaInicio: fechaInicioDate ? toDayStartIso(fechaInicioDate) : undefined,
      fechaFin: fechaFinDate ? toDayEndIso(fechaFinDate) : undefined,
      idEstado,
      pagina,
      registrosPorPagina,
    }),
    [
      idMedico,
      idPaciente,
      fechaInicioDate,
      fechaFinDate,
      idEstado,
      pagina,
      registrosPorPagina,
    ],
  );

  const { data: estadosTurno } = useEstadosTurnoQuery();
  const { data, isLoading, isFetching, error, refetch } =
    useTurnosQuery(filtro);

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const summaryStats = useMemo(() => {
    let pendientes = 0;
    let realizados = 0;
    for (const item of items) {
      if (item.idEstado === ESTADO_TURNO.PENDIENTE) {
        pendientes += 1;
      } else if (item.idEstado === ESTADO_TURNO.REALIZADO) {
        realizados += 1;
      }
    }
    return {
      totalFiltro: data?.totalRegistros ?? 0,
      pendientesPagina: pendientes,
      realizadosPagina: realizados,
    };
  }, [items, data?.totalRegistros]);

  const columns = useMemo<ColumnDef<TurnoDetalleDto>[]>(
    () => [
      {
        accessorKey: 'fechaTurno',
        header: 'Fecha y hora',
        cell: ({ row }) => (
          <div className="tabular-nums">
            <p className="font-semibold text-slate-900">
              {formatTurnoHora(row.original.fechaTurno)} hs
            </p>
            <p className="text-xs text-slate-500">
              {formatDate(row.original.fechaTurno)}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'pacienteNombreCompleto',
        header: 'Paciente',
        cell: ({ row }) => {
          const t = row.original;
          return (
            <div className="min-w-0">
              <Link
                to={`/pacientes/${t.idPaciente}`}
                onClick={(e) => e.stopPropagation()}
                className="font-medium text-slate-900 hover:text-sky-600 hover:underline"
              >
                {t.pacienteNombreCompleto}
              </Link>
              <p className="text-xs text-slate-500 tabular-nums">
                DNI {t.pacienteDni}
                {t.pacienteTelefono?.trim() ? ` · ${t.pacienteTelefono}` : ''}
              </p>
            </div>
          );
        },
      },
      {
        accessorKey: 'medicoNombreCompleto',
        header: 'Médico',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-slate-800">
              {row.original.medicoNombreCompleto}
            </p>
            <p className="text-xs text-slate-500 tabular-nums">
              Mat. {row.original.medicoMatricula}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'idEstado',
        header: 'Estado',
        cell: ({ row }) => (
          <TurnoEstadoBadge
            idEstado={row.original.idEstado}
            descripcion={row.original.estadoDescripcion}
          />
        ),
      },
      {
        accessorKey: 'observacion',
        header: 'Observación',
        cell: ({ row }) => (
          <p
            className="max-w-[220px] truncate text-xs text-slate-600"
            title={row.original.observacion ?? undefined}
          >
            {row.original.observacion?.trim() || '—'}
          </p>
        ),
      },
      {
        id: 'acciones',
        header: () => <span className="sr-only">Acciones</span>,
        cell: ({ row }) => (
          <TurnoRowActions
            turno={row.original}
            onViewDetail={setDetailTarget}
            onCambiarEstado={setEstadoTarget}
            onCancelarTurno={setCancelarTarget}
          />
        ),
      },
    ],
    [],
  );

  const pageTitle =
    role === ROLES.RECEPCIONISTA ? 'Agenda Operativa del Día' : 'Agenda de Turnos';

  const hasExtraFilters = Boolean(
    idMedico !== undefined ||
      idPaciente !== undefined ||
      idEstado !== undefined ||
      activePreset !== 'hoy',
  );

  const clearAllFilters = () => {
    if (role === ROLES.MEDICO) {
      setMedicoIdPreferido(null);
    }
    const hoyRange = getPresetRange('hoy');
    updateParams({
      preset: 'hoy',
      fechaInicio: hoyRange.fechaInicio,
      fechaFin: hoyRange.fechaFin,
      idMedico: undefined,
      idPaciente: undefined,
      idEstado: undefined,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={pageTitle}
        description="Consultá la disponibilidad por profesional y fecha, gestioná estados y registrá cancelaciones liberando horarios."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Modo de visualización de agenda"
              className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5"
            >
              <Button
                type="button"
                variant={vista === 'tabla' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-8 px-2.5"
                onClick={() => updateParams({ vista: 'tabla' }, false)}
              >
                <TableIcon className="h-4 w-4" aria-hidden="true" />
                Tabla
              </Button>
              <Button
                type="button"
                variant={vista === 'agenda' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-8 px-2.5"
                onClick={() => updateParams({ vista: 'agenda' }, false)}
              >
                <LayoutList className="h-4 w-4" aria-hidden="true" />
                Agenda del día
              </Button>
            </div>

            <Button type="button" onClick={() => setAgendarOpen(true)}>
              <CalendarPlus aria-hidden="true" />
              Agendar turno
            </Button>
          </div>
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
                  { key: 'manana', label: 'Mañana' },
                  { key: 'semana', label: 'Esta semana' },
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

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="outline" className="tabular-nums">
                Total filtro: {summaryStats.totalFiltro}
              </Badge>
              <Badge
                variant="outline"
                className="border-amber-200 bg-amber-50 text-amber-800 tabular-nums"
              >
                Pendientes (pág.): {summaryStats.pendientesPagina}
              </Badge>
              <Badge
                variant="outline"
                className="border-emerald-200 bg-emerald-50 text-emerald-700 tabular-nums"
              >
                Realizados (pág.): {summaryStats.realizadosPagina}
              </Badge>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-[150px_150px_1fr_1fr_180px_auto] lg:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="filtro-fecha-inicio" className="text-xs text-slate-600">
                Desde
              </Label>
              <Input
                id="filtro-fecha-inicio"
                type="date"
                value={fechaInicioDate}
                className="h-10 tabular-nums"
                onChange={(e) =>
                  updateParams({
                    preset: 'custom',
                    fechaInicio: e.target.value || undefined,
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filtro-fecha-fin" className="text-xs text-slate-600">
                Hasta
              </Label>
              <Input
                id="filtro-fecha-fin"
                type="date"
                value={fechaFinDate}
                className="h-10 tabular-nums"
                onChange={(e) =>
                  updateParams({
                    preset: 'custom',
                    fechaFin: e.target.value || undefined,
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filtro-medico" className="text-xs text-slate-600">
                Médico
              </Label>
              <MedicoSelect
                id="filtro-medico"
                value={idMedico}
                onValueChange={handleMedicoFilterChange}
                soloActivos={false}
                allowEmpty
                emptyLabel="Todos los médicos"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="filtro-paciente" className="text-xs text-slate-600">
                Paciente
              </Label>
              <PacienteSearchSelect
                id="filtro-paciente"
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
              <Label htmlFor="filtro-estado" className="text-xs text-slate-600">
                Estado
              </Label>
              <Select
                value={idEstado !== undefined ? String(idEstado) : ALL_STATES_VALUE}
                onValueChange={(val) =>
                  updateParams({
                    idEstado: val === ALL_STATES_VALUE ? undefined : val,
                  })
                }
              >
                <SelectTrigger id="filtro-estado">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL_STATES_VALUE}>
                    Todos los estados
                  </SelectItem>
                  {(estadosTurno ?? []).map((estado) => (
                    <SelectItem key={estado.id} value={String(estado.id)}>
                      {estado.descripcion}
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

      {vista === 'tabla' ? (
        <DataTable
          columns={columns}
          data={items}
          isLoading={isLoading}
          error={error}
          onRetry={() => void refetch()}
          onRowClick={setDetailTarget}
          emptyTitle="No se encontraron turnos"
          emptyDescription="No hay citas que coincidan con el rango de fechas y filtros seleccionados."
          emptyAction={
            <div className="flex flex-wrap items-center justify-center gap-2">
              {activePreset !== 'todos' ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset('todos')}
                >
                  <CalendarDays aria-hidden="true" />
                  Ver toda la agenda
                </Button>
              ) : null}
              <Button
                type="button"
                size="sm"
                onClick={() => setAgendarOpen(true)}
              >
                <CalendarPlus aria-hidden="true" />
                Agendar turno
              </Button>
            </div>
          }
        />
      ) : (
        <AgendaDiaView
          turnos={items}
          isLoading={isLoading}
          error={error}
          onRetry={() => void refetch()}
          onSelectTurno={setDetailTarget}
          onCambiarEstado={setEstadoTarget}
          onCancelarTurno={setCancelarTarget}
          emptyAction={
            <Button
              type="button"
              size="sm"
              onClick={() => setAgendarOpen(true)}
            >
              <CalendarPlus aria-hidden="true" />
              Agendar turno
            </Button>
          }
        />
      )}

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

      <AgendarTurnoDialog
        open={agendarOpen}
        onOpenChange={setAgendarOpen}
        defaultPacienteId={idPaciente}
        defaultMedicoId={idMedico}
      />

      <TurnoDetailDrawer
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailTarget(null);
          }
        }}
        turno={detailTarget}
        onCambiarEstado={setEstadoTarget}
        onCancelarTurno={setCancelarTarget}
      />

      <CambiarEstadoTurnoDialog
        open={Boolean(estadoTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setEstadoTarget(null);
          }
        }}
        turno={estadoTarget}
        onSuccess={(updated) => {
          if (detailTarget?.idTurno === updated.idTurno) {
            setDetailTarget(updated);
          }
        }}
      />

      <CancelarTurnoDialog
        open={Boolean(cancelarTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setCancelarTarget(null);
          }
        }}
        turno={cancelarTarget}
        onSuccess={(updated) => {
          if (detailTarget?.idTurno === updated.idTurno) {
            setDetailTarget(updated);
          }
        }}
      />
    </div>
  );
}
