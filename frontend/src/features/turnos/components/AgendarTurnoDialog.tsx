import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CalendarPlus, Info, Loader2 } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth, useAuthStore } from '@/features/auth';
import { MedicoSelect } from '@/features/medicos';
import { PacienteSearchSelect } from '@/features/pacientes';
import { ApiNormalizedError } from '@/lib/api-error';
import { ROLES } from '@/lib/constants';
import { useAgendarTurnoMutation } from '@/features/turnos/hooks/use-turnos';
import {
  getDefaultTurnoDateTimeInput,
  toBackendLocalDateTime,
} from '@/features/turnos/lib/turno-rules';
import {
  agendarTurnoSchema,
  type AgendarTurnoFormValues,
} from '@/features/turnos/schemas/turno-schema';
import type { TurnoDetalleDto } from '@/features/turnos/types/turnos';

interface AgendarTurnoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPacienteId?: number;
  lockPaciente?: boolean;
  defaultMedicoId?: number;
  defaultFechaTurno?: string;
  onSuccess?: (turno: TurnoDetalleDto) => void;
}

function AgendarTurnoForm({
  onClose,
  defaultPacienteId,
  lockPaciente = false,
  defaultMedicoId,
  defaultFechaTurno,
  onSuccess,
}: Omit<AgendarTurnoDialogProps, 'open' | 'onOpenChange'> & {
  onClose: () => void;
}) {
  const { role } = useAuth();
  const medicoIdPreferido = useAuthStore((state) => state.medicoIdPreferido);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isScheduleConflict, setIsScheduleConflict] = useState(false);

  const agendarMutation = useAgendarTurnoMutation();

  const initialMedicoId =
    defaultMedicoId ??
    (role === ROLES.MEDICO && medicoIdPreferido ? medicoIdPreferido : 0);

  const {
    register,
    control,
    watch,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<AgendarTurnoFormValues>({
    resolver: zodResolver(agendarTurnoSchema),
    defaultValues: {
      idPaciente: defaultPacienteId ?? 0,
      idMedico: initialMedicoId,
      fechaTurno: defaultFechaTurno ?? getDefaultTurnoDateTimeInput(),
      observacion: '',
    },
  });

  const observacionValue = watch('observacion') ?? '';

  const onSubmit = async (values: AgendarTurnoFormValues) => {
    setServerError(null);
    setIsScheduleConflict(false);

    try {
      const created = await agendarMutation.mutateAsync({
        idPaciente: values.idPaciente,
        idMedico: values.idMedico,
        fechaTurno: toBackendLocalDateTime(values.fechaTurno),
        observacion: values.observacion?.trim() || null,
      });

      toast.success('Turno agendado exitosamente en estado Pendiente.');
      onSuccess?.(created);
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        for (const field of [
          'idPaciente',
          'idMedico',
          'fechaTurno',
          'observacion',
        ] as const) {
          if (error.fieldErrors[field]) {
            setError(field, {
              type: 'server',
              message: error.fieldErrors[field],
            });
          }
        }

        const conflictDetected =
          error.status === 400 &&
          error.message.toLowerCase().includes('horario');
        setIsScheduleConflict(conflictDetected);
        setServerError(error.message);
      } else {
        setServerError('No se pudo agendar el turno. Intentá nuevamente.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError ? (
        <div
          role="alert"
          className="space-y-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-3 text-sm text-rose-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
              aria-hidden="true"
            />
            <p className="font-medium">{serverError}</p>
          </div>
          {isScheduleConflict ? (
            <p className="pl-6 text-xs text-rose-800">
              Elegí otro horario para este profesional. Recordá que únicamente
              los turnos en estado <strong>Cancelado (2)</strong> o{' '}
              <strong>Anulado (5)</strong> liberan el horario ocupado.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="turno-paciente">
          Paciente <span className="text-rose-500">*</span>
        </Label>
        <Controller
          control={control}
          name="idPaciente"
          render={({ field }) => (
            <PacienteSearchSelect
              id="turno-paciente"
              value={field.value > 0 ? field.value : undefined}
              onValueChange={(id) => field.onChange(id ?? 0)}
              disabled={lockPaciente || agendarMutation.isPending}
              ariaInvalid={Boolean(errors.idPaciente)}
            />
          )}
        />
        {errors.idPaciente ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.idPaciente.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="turno-medico">
          Médico <span className="text-rose-500">*</span>
        </Label>
        <Controller
          control={control}
          name="idMedico"
          render={({ field }) => (
            <MedicoSelect
              id="turno-medico"
              value={field.value > 0 ? field.value : undefined}
              onValueChange={(id) => field.onChange(id ?? 0)}
              soloActivos
              placeholder="Seleccioná un profesional activo"
              disabled={agendarMutation.isPending}
              ariaInvalid={Boolean(errors.idMedico)}
            />
          )}
        />
        {errors.idMedico ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.idMedico.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="turno-fecha">
          Fecha y hora del turno <span className="text-rose-500">*</span>
        </Label>
        <Input
          id="turno-fecha"
          type="datetime-local"
          min="2000-01-02T00:00"
          className="tabular-nums"
          aria-invalid={Boolean(errors.fechaTurno)}
          disabled={agendarMutation.isPending}
          {...register('fechaTurno')}
        />
        {errors.fechaTurno ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.fechaTurno.message}
          </p>
        ) : (
          <p className="flex items-center gap-1.5 text-xs text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            El horario se registra en hora local del centro médico. Solo
            Cancelado y Anulado liberan horarios ocupados.
          </p>
        )}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="turno-observacion">Observación</Label>
          <span className="text-xs text-slate-400 tabular-nums">
            {observacionValue.length}/1000
          </span>
        </div>
        <Textarea
          id="turno-observacion"
          rows={3}
          maxLength={1000}
          placeholder="Motivo de consulta o indicaciones administrativas (opcional)…"
          aria-invalid={Boolean(errors.observacion)}
          disabled={agendarMutation.isPending}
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
          disabled={agendarMutation.isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={agendarMutation.isPending}>
          {agendarMutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <CalendarPlus aria-hidden="true" />
          )}
          Agendar turno
        </Button>
      </DialogFooter>
    </form>
  );
}

export function AgendarTurnoDialog({
  open,
  onOpenChange,
  defaultPacienteId,
  lockPaciente = false,
  defaultMedicoId,
  defaultFechaTurno,
  onSuccess,
}: AgendarTurnoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Agendar nuevo turno</DialogTitle>
          <DialogDescription>
            Asociá un paciente activo, un médico activo y el horario de
            atención. El turno iniciará en estado Pendiente.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <AgendarTurnoForm
            onClose={() => onOpenChange(false)}
            defaultPacienteId={defaultPacienteId}
            lockPaciente={lockPaciente}
            defaultMedicoId={defaultMedicoId}
            defaultFechaTurno={defaultFechaTurno}
            onSuccess={onSuccess}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
