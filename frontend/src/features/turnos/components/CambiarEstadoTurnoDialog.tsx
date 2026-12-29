import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, AlertTriangle, Info, Loader2 } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { TurnoEstadoBadge } from '@/components/shared';
import { useEstadosTurnoQuery } from '@/features/catalogos';
import { ApiNormalizedError } from '@/lib/api-error';
import { ESTADO_TURNO } from '@/lib/constants';
import { formatDateTime } from '@/lib/date';
import { useCambiarEstadoTurnoMutation } from '@/features/turnos/hooks/use-turnos';
import {
  canEditEstadoTurno,
  doesTurnoReleaseSlot,
  getDisabledEstadoReason,
} from '@/features/turnos/lib/turno-rules';
import {
  actualizarEstadoTurnoSchema,
  type ActualizarEstadoTurnoFormValues,
} from '@/features/turnos/schemas/turno-schema';
import type { TurnoDetalleDto } from '@/features/turnos/types/turnos';

const FALLBACK_ESTADOS = [
  { id: ESTADO_TURNO.PENDIENTE, descripcion: 'Pendiente' },
  { id: ESTADO_TURNO.REALIZADO, descripcion: 'Realizado' },
  { id: ESTADO_TURNO.CANCELADO, descripcion: 'Cancelado' },
  { id: ESTADO_TURNO.RECHAZADO, descripcion: 'Rechazado' },
  { id: ESTADO_TURNO.POSTERGADO, descripcion: 'Postergado' },
  { id: ESTADO_TURNO.ANULADO, descripcion: 'Anulado' },
  { id: ESTADO_TURNO.DERIVADO, descripcion: 'Derivado' },
] as const;

interface CambiarEstadoTurnoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  turno: TurnoDetalleDto | null;
  onSuccess?: (turno: TurnoDetalleDto) => void;
}

function CambiarEstadoForm({
  turno,
  onClose,
  onSuccess,
}: {
  turno: TurnoDetalleDto;
  onClose: () => void;
  onSuccess?: (turno: TurnoDetalleDto) => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const { data: estadosCatalogo } = useEstadosTurnoQuery();
  const cambiarEstadoMutation = useCambiarEstadoTurnoMutation();

  const estados =
    estadosCatalogo && estadosCatalogo.length > 0
      ? estadosCatalogo
      : FALLBACK_ESTADOS;

  const isLocked = !canEditEstadoTurno(turno.idEstado);
  const disabledReason = getDisabledEstadoReason(turno.idEstado);

  const {
    register,
    control,
    watch,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ActualizarEstadoTurnoFormValues>({
    resolver: zodResolver(actualizarEstadoTurnoSchema),
    defaultValues: {
      nuevoEstado: turno.idEstado,
      observacion: '',
    },
  });

  const selectedEstado = watch('nuevoEstado');
  const observacionValue = watch('observacion') ?? '';
  const isReopeningToPending =
    selectedEstado === ESTADO_TURNO.PENDIENTE &&
    turno.idEstado !== ESTADO_TURNO.PENDIENTE;
  const isReleasingState =
    doesTurnoReleaseSlot(selectedEstado) && selectedEstado !== turno.idEstado;

  const onSubmit = async (values: ActualizarEstadoTurnoFormValues) => {
    if (isLocked) {
      return;
    }

    setServerError(null);

    try {
      const updated = await cambiarEstadoMutation.mutateAsync({
        id: turno.idTurno,
        payload: {
          nuevoEstado: values.nuevoEstado,
          observacion: values.observacion?.trim() || null,
        },
      });

      toast.success('Estado del turno actualizado exitosamente.');
      onSuccess?.(updated);
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        for (const field of ['nuevoEstado', 'observacion'] as const) {
          if (error.fieldErrors[field]) {
            setError(field, {
              type: 'server',
              message: error.fieldErrors[field],
            });
          }
        }
        setServerError(error.message);
      } else {
        setServerError(
          'No se pudo actualizar el estado del turno. Intentá nuevamente.',
        );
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
      ) : null}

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
        <Label htmlFor="turno-nuevo-estado">
          Nuevo estado <span className="text-rose-500">*</span>
        </Label>
        <Controller
          control={control}
          name="nuevoEstado"
          render={({ field }) => (
            <Select
              value={String(field.value)}
              onValueChange={(val) => field.onChange(Number(val))}
              disabled={isLocked || cambiarEstadoMutation.isPending}
            >
              <SelectTrigger
                id="turno-nuevo-estado"
                aria-invalid={Boolean(errors.nuevoEstado)}
              >
                <SelectValue placeholder="Seleccioná un estado" />
              </SelectTrigger>
              <SelectContent>
                {estados.map((estado) => (
                  <SelectItem key={estado.id} value={String(estado.id)}>
                    {estado.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.nuevoEstado ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.nuevoEstado.message}
          </p>
        ) : null}
      </div>

      {isReopeningToPending ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
            aria-hidden="true"
          />
          <p>
            Al reabrir este turno a <strong>Pendiente</strong>, el sistema
            validará nuevamente que el médico no tenga otro turno activo en ese
            mismo horario.
          </p>
        </div>
      ) : null}

      {isReleasingState ? (
        <div className="flex items-start gap-2.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-900">
          <Info
            className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
            aria-hidden="true"
          />
          <p>
            Los estados Cancelado y Anulado liberan el horario en la agenda del
            médico. Si necesitás registrar un motivo formal de cancelación, usá
            la acción &ldquo;Cancelar turno&rdquo;.
          </p>
        </div>
      ) : null}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="estado-observacion">Observación</Label>
          <span className="text-xs text-slate-400 tabular-nums">
            {observacionValue.length}/1000
          </span>
        </div>
        <Textarea
          id="estado-observacion"
          rows={3}
          maxLength={1000}
          placeholder="Opcional: escribí una nueva observación (si queda vacío, se conserva la actual)…"
          aria-invalid={Boolean(errors.observacion)}
          disabled={isLocked || cambiarEstadoMutation.isPending}
          {...register('observacion')}
        />
        {errors.observacion ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.observacion.message}
          </p>
        ) : null}
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={cambiarEstadoMutation.isPending}
        >
          Cerrar
        </Button>
        <Button
          type="submit"
          disabled={isLocked || cambiarEstadoMutation.isPending}
        >
          {cambiarEstadoMutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : null}
          Guardar estado
        </Button>
      </DialogFooter>
    </form>
  );
}

export function CambiarEstadoTurnoDialog({
  open,
  onOpenChange,
  turno,
  onSuccess,
}: CambiarEstadoTurnoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cambiar estado del turno</DialogTitle>
          <DialogDescription>
            Actualizá el estado operativo de la cita médica respetando las
            reglas de agenda.
          </DialogDescription>
        </DialogHeader>

        {open && turno ? (
          <CambiarEstadoForm
            turno={turno}
            onClose={() => onOpenChange(false)}
            onSuccess={onSuccess}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
