import { useMemo, type ReactNode } from 'react';
import { CalendarDays, Clock, IdCard, Phone, Stethoscope, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
  TurnoEstadoBadge,
} from '@/components/shared';
import { TurnoRowActions } from '@/features/turnos/components/TurnoRowActions';
import {
  formatTurnoDiaHeading,
  formatTurnoDiaKey,
  formatTurnoHora,
} from '@/features/turnos/lib/turno-rules';
import type { TurnoDetalleDto } from '@/features/turnos/types/turnos';

interface AgendaDiaViewProps {
  turnos: TurnoDetalleDto[];
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onSelectTurno: (turno: TurnoDetalleDto) => void;
  onCambiarEstado: (turno: TurnoDetalleDto) => void;
  onCancelarTurno: (turno: TurnoDetalleDto) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

export function AgendaDiaView({
  turnos,
  isLoading = false,
  error = null,
  onRetry,
  onSelectTurno,
  onCambiarEstado,
  onCancelarTurno,
  emptyTitle = 'No hay turnos programados',
  emptyDescription = 'Probá ajustar el rango de fechas o los filtros aplicados.',
  emptyAction,
}: AgendaDiaViewProps) {
  const groupedByDay = useMemo(() => {
    const groups = new Map<string, TurnoDetalleDto[]>();
    for (const turno of turnos) {
      const key = formatTurnoDiaKey(turno.fechaTurno);
      const list = groups.get(key);
      if (list) {
        list.push(turno);
      } else {
        groups.set(key, [turno]);
      }
    }
    return Array.from(groups.entries());
  }, [turnos]);

  if (isLoading) {
    return <CardGridSkeleton count={6} />;
  }

  if (error) {
    return (
      <ErrorState
        message={error.message || 'No se pudo cargar la agenda del día.'}
        onRetry={onRetry}
      />
    );
  }

  if (turnos.length === 0) {
    return (
      <EmptyState
        icon={CalendarDays}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="space-y-6">
      {groupedByDay.map(([diaKey, dayTurnos]) => (
        <section key={diaKey} className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <CalendarDays
                className="h-4 w-4 text-sky-600"
                aria-hidden="true"
              />
              {formatTurnoDiaHeading(diaKey)}
            </h2>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {dayTurnos.length} {dayTurnos.length === 1 ? 'turno' : 'turnos'}
            </span>
          </div>

          <div className="space-y-2.5">
            {dayTurnos.map((turno) => (
              <Card
                key={turno.idTurno}
                onClick={() => onSelectTurno(turno)}
                className="cursor-pointer transition-colors hover:border-sky-300 hover:bg-sky-50/20"
              >
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex shrink-0 flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center">
                      <Clock
                        className="mb-0.5 h-3.5 w-3.5 text-sky-600"
                        aria-hidden="true"
                      />
                      <span className="text-sm font-semibold text-slate-900 tabular-nums">
                        {formatTurnoHora(turno.fechaTurno)}
                      </span>
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/pacientes/${turno.idPaciente}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1.5 font-semibold text-slate-900 hover:text-sky-600 hover:underline"
                        >
                          <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {turno.pacienteNombreCompleto}
                        </Link>
                        <TurnoEstadoBadge
                          idEstado={turno.idEstado}
                          descripcion={turno.estadoDescripcion}
                        />
                        <span className="text-xs text-slate-400 tabular-nums">
                          #{turno.idTurno}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <IdCard className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          DNI {turno.pacienteDni}
                        </span>
                        {turno.pacienteTelefono?.trim() ? (
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                            {turno.pacienteTelefono}
                          </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1">
                          <Stethoscope className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          {turno.medicoNombreCompleto} (Mat. {turno.medicoMatricula})
                        </span>
                      </div>

                      {turno.observacion?.trim() ? (
                        <p className="line-clamp-1 text-xs text-slate-500">
                          {turno.observacion}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="shrink-0 self-end sm:self-center">
                    <TurnoRowActions
                      turno={turno}
                      onViewDetail={onSelectTurno}
                      onCambiarEstado={onCambiarEstado}
                      onCancelarTurno={onCancelarTurno}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
