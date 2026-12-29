import { useState } from 'react';
import {
  CalendarClock,
  CreditCard,
  FilePlus2,
  IdCard,
  Phone,
  RefreshCw,
  Stethoscope,
  User,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { TurnoEstadoBadge } from '@/components/shared';
import { RoleGate } from '@/features/auth';
import { RegistrarEvolucionDialog } from '@/features/historias';
import { RegistrarPagoDialog } from '@/features/pagos';
import { ESTADO_TURNO, ROLES } from '@/lib/constants';
import { formatDateTime } from '@/lib/date';
import { useTurnoDetailQuery } from '@/features/turnos/hooks/use-turnos';
import {
  canCancelTurno,
  canEditEstadoTurno,
  getDisabledCancelarReason,
  getDisabledEstadoReason,
} from '@/features/turnos/lib/turno-rules';
import type { TurnoDetalleDto } from '@/features/turnos/types/turnos';

interface TurnoDetailDrawerProps {
  turno: TurnoDetalleDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCambiarEstado: (turno: TurnoDetalleDto) => void;
  onCancelarTurno: (turno: TurnoDetalleDto) => void;
}

export function TurnoDetailDrawer({
  turno,
  open,
  onOpenChange,
  onCambiarEstado,
  onCancelarTurno,
}: TurnoDetailDrawerProps) {
  const [evolucionOpen, setEvolucionOpen] = useState(false);
  const [pagoOpen, setPagoOpen] = useState(false);
  const turnoId = turno?.idTurno ?? 0;
  const { data: freshTurno } = useTurnoDetailQuery(turnoId, {
    enabled: open && turnoId > 0,
  });

  const current = freshTurno ?? turno;
  if (!current) {
    return null;
  }

  const editableEstado = canEditEstadoTurno(current.idEstado);
  const cancelable = canCancelTurno(current.idEstado);
  const canRegisterEvolucion =
    current.idEstado !== ESTADO_TURNO.CANCELADO &&
    current.idEstado !== ESTADO_TURNO.ANULADO;
  const canRegisterPago = canRegisterEvolucion;
  const disabledEstadoReason = getDisabledEstadoReason(current.idEstado);
  const disabledCancelarReason = getDisabledCancelarReason(current.idEstado);

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-5 overflow-y-auto sm:max-w-lg"
      >
        <SheetHeader className="pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <SheetTitle className="tabular-nums">
              Turno #{current.idTurno}
            </SheetTitle>
            <TurnoEstadoBadge
              idEstado={current.idEstado}
              descripcion={current.estadoDescripcion}
            />
          </div>
          <SheetDescription className="tabular-nums">
            Programado para el {formatDateTime(current.fechaTurno)}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  Paciente
                </p>
                <p className="font-semibold text-slate-900">
                  {current.pacienteNombreCompleto}
                </p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <IdCard className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    DNI {current.pacienteDni}
                  </span>
                  {current.pacienteTelefono?.trim() ? (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                      {current.pacienteTelefono}
                    </span>
                  ) : null}
                </div>
              </div>

              <Button asChild variant="outline" size="sm">
                <Link
                  to={`/pacientes/${current.idPaciente}`}
                  onClick={() => onOpenChange(false)}
                >
                  Ver paciente
                </Link>
              </Button>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                  <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                  Profesional asignado
                </p>
                <p className="font-semibold text-slate-900">
                  {current.medicoNombreCompleto}
                </p>
                <p className="text-xs text-slate-600 tabular-nums">
                  Matrícula {current.medicoMatricula}
                </p>
              </div>

              <Button asChild variant="ghost" size="sm">
                <Link
                  to={`/medicos/${current.idMedico}`}
                  onClick={() => onOpenChange(false)}
                >
                  Ver médico
                </Link>
              </Button>
            </div>
          </section>

          <section className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Observación
            </p>
            <p className="whitespace-pre-wrap text-sm text-slate-700">
              {current.observacion?.trim() || 'Sin observaciones registradas.'}
            </p>
          </section>

          <section className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs sm:grid-cols-2">
            <div>
              <p className="flex items-center gap-1 font-medium text-slate-500">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                Fecha de alta
              </p>
              <p className="mt-1 text-slate-900 tabular-nums">
                {formatDateTime(current.fechaAlta)}
              </p>
            </div>
            <div>
              <p className="font-medium text-slate-500">Última modificación</p>
              <p className="mt-1 text-slate-900 tabular-nums">
                {current.fechaModificacion
                  ? formatDateTime(current.fechaModificacion)
                  : 'Sin modificaciones'}
              </p>
            </div>
          </section>

          <Separator />

          <section className="space-y-2.5">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Accesos rápidos clínicos y de caja
            </p>
            <div className="flex flex-wrap gap-2">
              <RoleGate allow={[ROLES.ADMINISTRADOR, ROLES.MEDICO]}>
                <span
                  title={
                    !canRegisterEvolucion
                      ? 'No es posible asociar una evolución clínica a un turno cancelado o anulado.'
                      : undefined
                  }
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canRegisterEvolucion}
                    onClick={() => setEvolucionOpen(true)}
                  >
                    <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                    Registrar evolución clínica
                  </Button>
                </span>
              </RoleGate>

              <RoleGate allow={[ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA]}>
                <span
                  title={
                    !canRegisterPago
                      ? 'No es posible asociar un cobro a un turno cancelado o anulado.'
                      : undefined
                  }
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!canRegisterPago}
                    onClick={() => setPagoOpen(true)}
                  >
                    <CreditCard className="h-4 w-4" aria-hidden="true" />
                    Registrar cobro
                  </Button>
                </span>
              </RoleGate>
            </div>
          </section>

          {!editableEstado || !cancelable ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
              {disabledEstadoReason ?? disabledCancelarReason}
            </div>
          ) : null}
        </div>

        <SheetFooter className="border-t border-slate-200 pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={!editableEstado}
            title={disabledEstadoReason}
            onClick={() => onCambiarEstado(current)}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Cambiar estado
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!cancelable}
            title={disabledCancelarReason}
            onClick={() => onCancelarTurno(current)}
          >
            <XCircle className="h-4 w-4" aria-hidden="true" />
            Cancelar turno
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>

    <RegistrarEvolucionDialog
      open={evolucionOpen}
      onOpenChange={setEvolucionOpen}
      defaultPacienteId={current.idPaciente}
      lockPaciente
      defaultMedicoId={current.idMedico}
      defaultTurnoId={current.idTurno}
      lockTurno
    />

    <RegistrarPagoDialog
      open={pagoOpen}
      onOpenChange={setPagoOpen}
      defaultPacienteId={current.idPaciente}
      lockPaciente
      defaultTurnoId={current.idTurno}
      lockTurno
    />
  </>
  );
}
