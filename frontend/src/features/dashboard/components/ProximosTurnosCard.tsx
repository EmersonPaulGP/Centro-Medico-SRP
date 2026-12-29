import { useState } from 'react';
import { ArrowRight, CalendarDays, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  EmptyState,
  ErrorState,
  TableSkeleton,
  TurnoEstadoBadge,
} from '@/components/shared';
import { useProximosTurnosQuery } from '@/features/dashboard/hooks/use-dashboard';
import { ESTADO_TURNO } from '@/lib/constants';
import { formatDateTime } from '@/lib/date';

const CANTIDAD_OPTIONS = [5, 10, 20, 50] as const;

const ESTADO_POR_DESCRIPCION: Readonly<Record<string, number>> = {
  pendiente: ESTADO_TURNO.PENDIENTE,
  realizado: ESTADO_TURNO.REALIZADO,
  cancelado: ESTADO_TURNO.CANCELADO,
  rechazado: ESTADO_TURNO.RECHAZADO,
  postergado: ESTADO_TURNO.POSTERGADO,
  anulado: ESTADO_TURNO.ANULADO,
  derivado: ESTADO_TURNO.DERIVADO,
};

function resolveEstadoId(descripcion: string): number {
  const normalized = descripcion.trim().toLowerCase();
  return ESTADO_POR_DESCRIPCION[normalized] ?? -1;
}

export function ProximosTurnosCard() {
  const [cantidad, setCantidad] = useState<number>(10);

  const { data, isLoading, isFetching, error, refetch } =
    useProximosTurnosQuery(cantidad);

  const turnos = data ?? [];

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 space-y-0 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CardTitle className="text-base font-semibold text-slate-900">
              Próximos turnos
            </CardTitle>
            {isFetching && !isLoading ? (
              <Loader2
                className="h-3.5 w-3.5 animate-spin text-sky-600"
                aria-label="Actualizando próximos turnos"
              />
            ) : null}
          </div>
          <CardDescription>
            Citas programadas a partir del día de hoy ordenadas cronológicamente
          </CardDescription>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-36">
            <Select
              value={String(cantidad)}
              onValueChange={(value) => setCantidad(Number(value))}
            >
              <SelectTrigger aria-label="Cantidad de próximos turnos" className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CANTIDAD_OPTIONS.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    Mostrar {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button asChild variant="outline" size="sm" className="h-9">
            <Link to="/turnos">
              <span>Ver agenda completa</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {isLoading ? (
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <TableSkeleton rows={5} columns={4} />
          </div>
        ) : error && !data ? (
          <ErrorState
            title="No se pudieron cargar los próximos turnos"
            message={error.message}
            onRetry={() => void refetch()}
          />
        ) : turnos.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="No hay próximos turnos programados"
            description="No se encontraron citas registradas a partir de la fecha actual."
            action={
              <Button asChild variant="outline" size="sm">
                <Link to="/turnos">Ir a la agenda</Link>
              </Button>
            }
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Fecha y hora</TableHead>
                  <TableHead>Paciente</TableHead>
                  <TableHead>Médico</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {turnos.map((turno) => (
                  <TableRow key={turno.idTurno}>
                    <TableCell className="whitespace-nowrap font-medium text-slate-900 tabular-nums">
                      {formatDateTime(turno.fechaTurno)}
                    </TableCell>
                    <TableCell className="text-slate-800">
                      {turno.pacienteNombre || '—'}
                    </TableCell>
                    <TableCell className="text-slate-700">
                      {turno.medicoNombre || '—'}
                    </TableCell>
                    <TableCell>
                      <TurnoEstadoBadge
                        idEstado={resolveEstadoId(turno.estadoDescripcion)}
                        descripcion={turno.estadoDescripcion}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
