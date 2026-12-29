import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { CalendarPlus } from 'lucide-react';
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
import { DataTable, Pagination, TurnoEstadoBadge } from '@/components/shared';
import { useEstadosTurnoQuery } from '@/features/catalogos';
import { formatDateTime } from '@/lib/date';
import { AgendarTurnoDialog } from '@/features/turnos/components/AgendarTurnoDialog';
import { CambiarEstadoTurnoDialog } from '@/features/turnos/components/CambiarEstadoTurnoDialog';
import { CancelarTurnoDialog } from '@/features/turnos/components/CancelarTurnoDialog';
import { TurnoDetailDrawer } from '@/features/turnos/components/TurnoDetailDrawer';
import { TurnoRowActions } from '@/features/turnos/components/TurnoRowActions';
import { useTurnosQuery } from '@/features/turnos/hooks/use-turnos';
import type { TurnoDetalleDto } from '@/features/turnos/types/turnos';

const ALL_STATES_VALUE = '__ALL__';

interface PacienteTurnosTabProps {
  idPaciente: number;
  pacienteActivo: boolean;
}

export function PacienteTurnosTab({
  idPaciente,
  pacienteActivo,
}: PacienteTurnosTabProps) {
  const [idEstado, setIdEstado] = useState<number | undefined>(undefined);
  const [pagina, setPagina] = useState(1);
  const [agendarOpen, setAgendarOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<TurnoDetalleDto | null>(null);
  const [estadoTarget, setEstadoTarget] = useState<TurnoDetalleDto | null>(null);
  const [cancelarTarget, setCancelarTarget] = useState<TurnoDetalleDto | null>(
    null,
  );

  const { data: estadosTurno } = useEstadosTurnoQuery();
  const { data, isLoading, isFetching, error, refetch } = useTurnosQuery({
    idPaciente,
    idEstado,
    pagina,
    registrosPorPagina: 10,
  });

  const columns = useMemo<ColumnDef<TurnoDetalleDto>[]>(
    () => [
      {
        accessorKey: 'fechaTurno',
        header: 'Fecha y hora',
        cell: ({ row }) => (
          <span className="font-medium text-slate-900 tabular-nums">
            {formatDateTime(row.original.fechaTurno)}
          </span>
        ),
      },
      {
        accessorKey: 'medicoNombreCompleto',
        header: 'Profesional',
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-slate-900">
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
            className="max-w-xs truncate text-xs text-slate-600"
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

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Historial de turnos</CardTitle>
            <CardDescription>
              Citas programadas, realizadas y canceladas para este paciente.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={idEstado !== undefined ? String(idEstado) : ALL_STATES_VALUE}
              onValueChange={(val) => {
                setIdEstado(val === ALL_STATES_VALUE ? undefined : Number(val));
                setPagina(1);
              }}
            >
              <SelectTrigger
                className="h-9 w-44"
                aria-label="Filtrar turnos del paciente por estado"
              >
                <SelectValue placeholder="Todos los estados" />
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

            <span
              title={
                !pacienteActivo
                  ? 'El paciente debe estar activo para agendar nuevos turnos.'
                  : undefined
              }
            >
              <Button
                type="button"
                size="sm"
                disabled={!pacienteActivo}
                onClick={() => setAgendarOpen(true)}
              >
                <CalendarPlus aria-hidden="true" />
                Agendar turno
              </Button>
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          <DataTable
            columns={columns}
            data={data?.items ?? []}
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            onRowClick={setDetailTarget}
            emptyTitle="Sin turnos registrados"
            emptyDescription={
              idEstado !== undefined
                ? 'No hay turnos con el estado seleccionado para este paciente.'
                : 'Este paciente todavía no tiene turnos registrados.'
            }
            emptyAction={
              idEstado !== undefined ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIdEstado(undefined);
                    setPagina(1);
                  }}
                >
                  Ver todos
                </Button>
              ) : pacienteActivo ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setAgendarOpen(true)}
                >
                  <CalendarPlus aria-hidden="true" />
                  Agendar primer turno
                </Button>
              ) : null
            }
          />

          {data && data.totalRegistros > 0 ? (
            <Pagination
              paginaActual={data.paginaActual}
              totalPaginas={data.totalPaginas}
              totalRegistros={data.totalRegistros}
              registrosPorPagina={data.registrosPorPagina}
              onPageChange={setPagina}
              disabled={isFetching}
            />
          ) : null}
        </CardContent>
      </Card>

      <AgendarTurnoDialog
        open={agendarOpen}
        onOpenChange={setAgendarOpen}
        defaultPacienteId={idPaciente}
        lockPaciente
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
