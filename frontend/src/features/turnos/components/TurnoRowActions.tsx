import { Eye, RefreshCw, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  canCancelTurno,
  canEditEstadoTurno,
  getDisabledCancelarReason,
  getDisabledEstadoReason,
} from '@/features/turnos/lib/turno-rules';
import type { TurnoDetalleDto } from '@/features/turnos/types/turnos';

interface TurnoRowActionsProps {
  turno: TurnoDetalleDto;
  onViewDetail: (turno: TurnoDetalleDto) => void;
  onCambiarEstado: (turno: TurnoDetalleDto) => void;
  onCancelarTurno: (turno: TurnoDetalleDto) => void;
}

export function TurnoRowActions({
  turno,
  onViewDetail,
  onCambiarEstado,
  onCancelarTurno,
}: TurnoRowActionsProps) {
  const editableEstado = canEditEstadoTurno(turno.idEstado);
  const cancelable = canCancelTurno(turno.idEstado);
  const disabledEstadoReason = getDisabledEstadoReason(turno.idEstado);
  const disabledCancelarReason = getDisabledCancelarReason(turno.idEstado);

  return (
    <div
      className="flex items-center justify-end gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-slate-500 hover:text-sky-600"
        title="Ver detalle del turno"
        aria-label={`Ver detalle del turno #${turno.idTurno}`}
        onClick={() => onViewDetail(turno)}
      >
        <Eye className="h-4 w-4" aria-hidden="true" />
      </Button>

      <span title={disabledEstadoReason ?? 'Cambiar estado'}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-500 hover:text-slate-900"
          disabled={!editableEstado}
          aria-label={
            disabledEstadoReason
              ? `Cambiar estado deshabilitado: ${disabledEstadoReason}`
              : `Cambiar estado del turno #${turno.idTurno}`
          }
          onClick={() => onCambiarEstado(turno)}
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
        </Button>
      </span>

      <span title={disabledCancelarReason ?? 'Cancelar turno'}>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
          disabled={!cancelable}
          aria-label={
            disabledCancelarReason
              ? `Cancelar turno deshabilitado: ${disabledCancelarReason}`
              : `Cancelar turno #${turno.idTurno}`
          }
          onClick={() => onCancelarTurno(turno)}
        >
          <XCircle className="h-4 w-4" aria-hidden="true" />
        </Button>
      </span>
    </div>
  );
}
