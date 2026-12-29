import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, AlertTriangle, Loader2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { TurnoEstadoBadge } from '@/components/shared';
import { ApiNormalizedError } from '@/lib/api-error';
import { formatDateTime } from '@/lib/date';
import { useCancelarTurnoMutation } from '@/features/turnos/hooks/use-turnos';
import {
  canCancelTurno,
  getDisabledCancelarReason,
} from '@/features/turnos/lib/turno-rules';
import {
  cancelarTurnoSchema,
  type CancelarTurnoFormValues,
} from '@/features/turnos/schemas/turno-schema';
import type { TurnoDetalleDto } from '@/features/turnos/types/turnos';

interface CancelarTurnoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  turno: TurnoDetalleDto | null;
  onSuccess?: (turno: TurnoDetalleDto) => void;
}

function CancelarTurnoForm({
  turno,
  onClose,
  onSuccess,
}: {
  turno: TurnoDetalleDto;
  onClose: () => void;
  onSuccess?: (turno: TurnoDetalleDto) => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const cancelarMutation = useCancelarTurnoMutation();

  const isLocked = !canCancelTurno(turno.idEstado);
  const disabledReason = getDisabledCancelarReason(turno.idEstado);

  const {
    register,
    watch,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CancelarTurnoFormValues>({
    resolver: zodResolver(cancelarTurnoSchema),
    defaultValues: {
      motivoCancelacion: '',
    },
  });

  const motivoValue = watch('motivoCancelacion') ?? '';

  const onSubmit = async (values: CancelarTurnoFormValues) => {
    if (isLocked) {
      return;
    }

    setServerError(null);

    try {
      const updated = await cancelarMutation.mutateAsync({
        id: turno.idTurno,
        payload: {
          motivoCancelacion: values.motivoCancelacion.trim(),
        },
      });

      toast.success(
        'Turno cancelado exitosamente. El horario ha sido liberado.',
      );
      onSuccess?.(updated);
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        if (error.fieldErrors.motivoCancelacion) {
          setError('motivoCancelacion', {
            type: 'server',
            message: error.fieldErrors.motivoCancelacion,
          });
        }
        setServerError(error.message);
      } else {
        setServerError('No se pudo cancelar el turno. Intentá nuevamente.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-medium text-slate-900">
            {turno.pacienteNombreCompleto}
          </p>
          <TurnoEstadoBadge
            idEstado={turno.idEstado}
            descripcion={turno.estadoDescripcion}
          />
        </div>
        <p className="mt-1 text-xs text-slate-600 tabular-nums">
          Turno #{turno.idTurno} · {formatDateTime(turno.fechaTurno)} ·{' '}
          {turno.medicoNombreCompleto}
        </p>
      </div>

      {isLocked && disabledReason ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900"
        >
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <p>{disabledReason}</p>
        </div>
      ) : (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs text-amber-900">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <p>
            El turno pasará a estado <strong>Cancelado</strong>, el motivo se
            adjuntará a la observación y el horario del médico quedará liberado
            para nuevas reservas.
          </p>
        </div>
      )}

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-900"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <p>{serverError}</p>
        </div>
      ) : null}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="cancelar-motivo">
            Motivo de cancelación <span className="text-rose-500">*</span>
          </Label>
          <span className="text-xs text-slate-400 tabular-nums">
            {motivoValue.trim().length}/500
          </span>
        </div>
        <Textarea
          id="cancelar-motivo"
          rows={3}
          maxLength={500}
          placeholder="Ej. Paciente no puede asistir por viaje (mínimo 5 caracteres)…"
          autoFocus
          aria-invalid={Boolean(errors.motivoCancelacion)}
          disabled={isLocked || cancelarMutation.isPending}
          {...register('motivoCancelacion')}
        />
        {errors.motivoCancelacion ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.motivoCancelacion.message}
          </p>
        ) : (
          <p className="text-xs text-slate-500">
            Requerido entre 5 y 500 caracteres.
          </p>
        )}
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={cancelarMutation.isPending}
        >
          Volver
        </Button>
        <Button
          type="submit"
          variant="destructive"
          disabled={isLocked || cancelarMutation.isPending}
        >
          {cancelarMutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <XCircle aria-hidden="true" />
          )}
          Confirmar cancelación
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CancelarTurnoDialog({
  open,
  onOpenChange,
  turno,
  onSuccess,
}: CancelarTurnoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cancelar turno</DialogTitle>
          <DialogDescription>
            Registrá el motivo de cancelación para auditar la agenda y liberar
            el horario del profesional.
          </DialogDescription>
        </DialogHeader>

        {open && turno ? (
          <CancelarTurnoForm
            turno={turno}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
