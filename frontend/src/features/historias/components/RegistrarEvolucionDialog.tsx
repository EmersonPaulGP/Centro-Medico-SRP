import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  CalendarCheck2,
  FilePlus2,
  Loader2,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useAuth, useAuthStore } from '@/features/auth';
import { MedicoSelect } from '@/features/medicos';
import {
  ClinicalAlertsBanner,
  PacienteSearchSelect,
  usePacienteInfoQuery,
} from '@/features/pacientes';
import { useTurnosQuery } from '@/features/turnos/hooks/use-turnos';
import { ApiNormalizedError } from '@/lib/api-error';
import { ESTADO_TURNO, ROLES } from '@/lib/constants';
import { formatDateTime } from '@/lib/date';
import { useCreateHistoriaMutation } from '@/features/historias/hooks/use-historias';
import {
  crearHistoriaSchema,
  type CrearHistoriaFormValues,
} from '@/features/historias/schemas/historia-schema';
import type { HistoriaDetalleDto } from '@/features/historias/types/historias';

const NO_TURNO_VALUE = '__NONE__';

interface RegistrarEvolucionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPacienteId?: number;
  lockPaciente?: boolean;
  defaultMedicoId?: number;
  defaultTurnoId?: number | null;
  lockTurno?: boolean;
  onSuccess?: (historia: HistoriaDetalleDto) => void;
}

function RegistrarEvolucionForm({
  onClose,
  defaultPacienteId,
  lockPaciente = false,
  defaultMedicoId,
  defaultTurnoId,
  lockTurno = false,
  onSuccess,
}: Omit<RegistrarEvolucionDialogProps, 'open' | 'onOpenChange'> & {
  onClose: () => void;
}) {
  const { role } = useAuth();
  const medicoIdPreferido = useAuthStore((state) => state.medicoIdPreferido);
  const [serverError, setServerError] = useState<string | null>(null);

  const createMutation = useCreateHistoriaMutation();

  const initialMedicoId =
    defaultMedicoId ??
    (role === ROLES.MEDICO && medicoIdPreferido ? medicoIdPreferido : 0);

  const {
    register,
    control,
    watch,
    setValue,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CrearHistoriaFormValues>({
    resolver: zodResolver(crearHistoriaSchema),
    defaultValues: {
      idPaciente: defaultPacienteId ?? 0,
      idMedico: initialMedicoId,
      idTurno: defaultTurnoId ?? null,
      diagnostico: '',
      observacion: '',
    },
  });

  const watchedPacienteId = watch('idPaciente');
  const watchedMedicoId = watch('idMedico');
  const watchedTurnoId = watch('idTurno');
  const diagnosticoValue = watch('diagnostico') ?? '';
  const observacionValue = watch('observacion') ?? '';

  const { data: pacienteInfo } = usePacienteInfoQuery(watchedPacienteId, {
    enabled: watchedPacienteId > 0,
  });

  const { data: turnosPaciente } = useTurnosQuery(
    {
      idPaciente: watchedPacienteId > 0 ? watchedPacienteId : undefined,
      pagina: 1,
      registrosPorPagina: 25,
    },
    { enabled: watchedPacienteId > 0 && !lockTurno },
  );

  const eligibleTurnos = useMemo(() => {
    const items = turnosPaciente?.items ?? [];
    return items.filter(
      (t) =>
        t.idEstado !== ESTADO_TURNO.CANCELADO &&
        t.idEstado !== ESTADO_TURNO.ANULADO &&
        (watchedMedicoId <= 0 || t.idMedico === watchedMedicoId),
    );
  }, [turnosPaciente?.items, watchedMedicoId]);

  const hasDefaultTurnoInList = useMemo(
    () =>
      Boolean(
        defaultTurnoId &&
          eligibleTurnos.some((t) => t.idTurno === defaultTurnoId),
      ),
    [defaultTurnoId, eligibleTurnos],
  );

  const onSubmit = async (values: CrearHistoriaFormValues) => {
    setServerError(null);

    try {
      const created = await createMutation.mutateAsync({
        idPaciente: values.idPaciente,
        idMedico: values.idMedico,
        idTurno: values.idTurno && values.idTurno > 0 ? values.idTurno : null,
        diagnostico: values.diagnostico?.trim() || null,
        observacion: values.observacion.trim(),
      });

      toast.success(
        created.idTurno
          ? `Evolución registrada y Turno #${created.idTurno} cerrado como Realizado.`
          : 'Evolución clínica registrada exitosamente.',
      );
      onSuccess?.(created);
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        for (const field of [
          'idPaciente',
          'idMedico',
          'idTurno',
          'diagnostico',
          'observacion',
        ] as const) {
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
          'No se pudo registrar la evolución clínica. Intentá nuevamente.',
        );
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {watchedPacienteId > 0 ? (
        <ClinicalAlertsBanner info={pacienteInfo} />
      ) : null}

      {serverError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-3 text-sm text-rose-900"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
            aria-hidden="true"
          />
          <p>{serverError}</p>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="hist-paciente">
            Paciente <span className="text-rose-500">*</span>
          </Label>
          <Controller
            control={control}
            name="idPaciente"
            render={({ field }) => (
              <PacienteSearchSelect
                id="hist-paciente"
                value={field.value > 0 ? field.value : undefined}
                onValueChange={(id) => {
                  const nextId = id ?? 0;
                  field.onChange(nextId);
                  if (!lockTurno) {
                    setValue('idTurno', null);
                  }
                }}
                disabled={lockPaciente || createMutation.isPending}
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
          <Label htmlFor="hist-medico">
            Médico tratante <span className="text-rose-500">*</span>
          </Label>
          <Controller
            control={control}
            name="idMedico"
            render={({ field }) => (
              <MedicoSelect
                id="hist-medico"
                value={field.value > 0 ? field.value : undefined}
                onValueChange={(id) => field.onChange(id ?? 0)}
                soloActivos
                placeholder="Seleccioná el médico tratante"
                disabled={createMutation.isPending}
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
      </div>

      <div className="space-y-2">
        <Label htmlFor="hist-turno">Turno asociado (opcional)</Label>
        {lockTurno && defaultTurnoId ? (
          <div className="flex h-10 items-center justify-between rounded-lg border border-sky-200 bg-sky-50 px-3 text-sm text-sky-900">
            <span className="font-medium tabular-nums">
              Turno #{defaultTurnoId}
            </span>
            <Badge
              variant="outline"
              className="border-sky-300 bg-white text-sky-800"
            >
              Vinculado desde agenda
            </Badge>
          </div>
        ) : (
          <Controller
            control={control}
            name="idTurno"
            render={({ field }) => (
              <Select
                value={
                  field.value && field.value > 0
                    ? String(field.value)
                    : NO_TURNO_VALUE
                }
                onValueChange={(val) =>
                  field.onChange(val === NO_TURNO_VALUE ? null : Number(val))
                }
                disabled={
                  watchedPacienteId <= 0 || createMutation.isPending
                }
              >
                <SelectTrigger
                  id="hist-turno"
                  aria-invalid={Boolean(errors.idTurno)}
                >
                  <SelectValue placeholder="Sin turno asociado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_TURNO_VALUE}>
                    Sin turno asociado
                  </SelectItem>
                  {defaultTurnoId && !hasDefaultTurnoInList ? (
                    <SelectItem value={String(defaultTurnoId)}>
                      Turno #{defaultTurnoId}
                    </SelectItem>
                  ) : null}
                  {eligibleTurnos.map((turno) => (
                    <SelectItem
                      key={turno.idTurno}
                      value={String(turno.idTurno)}
                    >
                      Turno #{turno.idTurno} ·{' '}
                      {formatDateTime(turno.fechaTurno)} ·{' '}
                      {turno.estadoDescripcion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        )}
        {errors.idTurno ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.idTurno.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="hist-diagnostico">Diagnóstico</Label>
          <span className="text-xs text-slate-400 tabular-nums">
            {diagnosticoValue.length}/250
          </span>
        </div>
        <Input
          id="hist-diagnostico"
          maxLength={250}
          placeholder="Ej. Faringitis bacteriana aguda (opcional)"
          aria-invalid={Boolean(errors.diagnostico)}
          disabled={createMutation.isPending}
          {...register('diagnostico')}
        />
        {errors.diagnostico ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.diagnostico.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="hist-observacion">
            Observación y evolución clínica{' '}
            <span className="text-rose-500">*</span>
          </Label>
          <span className="text-xs text-slate-400 tabular-nums">
            {observacionValue.trim().length} caracteres (mín. 10)
          </span>
        </div>
        <Textarea
          id="hist-observacion"
          rows={5}
          placeholder="Describí síntomas, hallazgos del examen físico, conducta terapéutica e indicaciones…"
          aria-invalid={Boolean(errors.observacion)}
          disabled={createMutation.isPending}
          {...register('observacion')}
        />
        {errors.observacion ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.observacion.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        {watchedTurnoId && watchedTurnoId > 0 ? (
          <div className="flex items-start gap-2.5 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2.5 text-xs text-sky-900">
            <CalendarCheck2
              className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
              aria-hidden="true"
            />
            <p>
              Al guardar esta evolución, el{' '}
              <strong className="tabular-nums">Turno #{watchedTurnoId}</strong>{' '}
              pasará automáticamente a estado <strong>Realizado</strong>.
            </p>
          </div>
        ) : null}

        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          <Lock
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p>
            Por razones médicas y legales, las evoluciones son{' '}
            <strong>inmutables</strong> y no pueden editarse ni eliminarse una
            vez registradas.
          </p>
        </div>
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={createMutation.isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <FilePlus2 aria-hidden="true" />
          )}
          Guardar evolución
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RegistrarEvolucionDialog({
  open,
  onOpenChange,
  defaultPacienteId,
  lockPaciente = false,
  defaultMedicoId,
  defaultTurnoId,
  lockTurno = false,
  onSuccess,
}: RegistrarEvolucionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Registrar evolución clínica</DialogTitle>
          <DialogDescription>
            Documentá la consulta médica en la historia clínica inmutable del
            paciente.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <RegistrarEvolucionForm
            onClose={() => onOpenChange(false)}
            defaultPacienteId={defaultPacienteId}
            lockPaciente={lockPaciente}
            defaultMedicoId={defaultMedicoId}
            defaultTurnoId={defaultTurnoId}
            lockTurno={lockTurno}
            onSuccess={onSuccess}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
