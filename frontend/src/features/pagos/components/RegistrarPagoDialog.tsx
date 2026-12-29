import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Info,
  Loader2,
  Printer,
} from 'lucide-react';
import { Link } from 'react-router-dom';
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
import { PagoEstadoBadge } from '@/components/shared';
import { useConceptosPagoQuery } from '@/features/catalogos';
import { PacienteSearchSelect } from '@/features/pacientes';
import { useTurnosQuery } from '@/features/turnos/hooks/use-turnos';
import { ApiNormalizedError } from '@/lib/api-error';
import { ESTADO_TURNO, METODOS_PAGO } from '@/lib/constants';
import { formatCurrency } from '@/lib/currency';
import { formatDateTime } from '@/lib/date';
import { useRegistrarPagoMutation } from '@/features/pagos/hooks/use-pagos';
import {
  registrarPagoSchema,
  type RegistrarPagoFormValues,
} from '@/features/pagos/schemas/pago-schema';
import type { PagoDetalleDto } from '@/features/pagos/types/pagos';

const NO_TURNO_VALUE = '__NONE__';

interface RegistrarPagoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultPacienteId?: number;
  lockPaciente?: boolean;
  defaultTurnoId?: number | null;
  lockTurno?: boolean;
  onSuccess?: (pago: PagoDetalleDto) => void;
}

function RegistrarPagoForm({
  onClose,
  defaultPacienteId,
  lockPaciente = false,
  defaultTurnoId,
  lockTurno = false,
  onSuccess,
}: Omit<RegistrarPagoDialogProps, 'open' | 'onOpenChange'> & {
  onClose: () => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [createdPago, setCreatedPago] = useState<PagoDetalleDto | null>(null);

  const { data: conceptos, isLoading: conceptosLoading } =
    useConceptosPagoQuery();
  const registrarMutation = useRegistrarPagoMutation();

  const {
    register,
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegistrarPagoFormValues>({
    resolver: zodResolver(registrarPagoSchema),
    defaultValues: {
      idPaciente: defaultPacienteId ?? 0,
      idTurno: defaultTurnoId ?? null,
      idConcepto: 0,
      monto: undefined as unknown as number,
      metodoPago: METODOS_PAGO[0],
      observacion: '',
    },
  });

  const watchedPacienteId = watch('idPaciente');
  const observacionValue = watch('observacion') ?? '';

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
        t.idEstado !== ESTADO_TURNO.ANULADO,
    );
  }, [turnosPaciente?.items]);

  const hasDefaultTurnoInList = useMemo(
    () =>
      Boolean(
        defaultTurnoId &&
          eligibleTurnos.some((t) => t.idTurno === defaultTurnoId),
      ),
    [defaultTurnoId, eligibleTurnos],
  );

  const onSubmit = async (values: RegistrarPagoFormValues) => {
    setServerError(null);

    try {
      const created = await registrarMutation.mutateAsync({
        idPaciente: values.idPaciente,
        idTurno: values.idTurno && values.idTurno > 0 ? values.idTurno : null,
        idConcepto: values.idConcepto,
        monto: values.monto,
        metodoPago: values.metodoPago,
        observacion: values.observacion?.trim() || null,
      });

      toast.success('Cobro registrado exitosamente en estado Aprobado.');
      setCreatedPago(created);
      onSuccess?.(created);
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        for (const field of [
          'idPaciente',
          'idTurno',
          'idConcepto',
          'monto',
          'metodoPago',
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
        setServerError('No se pudo registrar el cobro. Intentá nuevamente.');
      }
    }
  };

  if (createdPago) {
    return (
      <div className="space-y-4">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold text-emerald-950">
                  Cobro #{createdPago.idPago} registrado
                </p>
                <PagoEstadoBadge
                  idEstado={createdPago.idEstado}
                  descripcion={createdPago.estadoDescripcion}
                />
              </div>
              <p className="text-sm text-emerald-900">
                {createdPago.pacienteNombreCompleto} · DNI{' '}
                <span className="tabular-nums">{createdPago.pacienteDni}</span>
              </p>
              <p className="text-sm text-emerald-900">
                {createdPago.conceptoDescripcion} —{' '}
                <strong className="tabular-nums">
                  {formatCurrency(createdPago.monto)}
                </strong>{' '}
                ({createdPago.metodoPago})
              </p>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setCreatedPago(null);
              reset({
                idPaciente: lockPaciente ? defaultPacienteId ?? 0 : 0,
                idTurno: lockTurno ? defaultTurnoId ?? null : null,
                idConcepto: 0,
                monto: undefined as unknown as number,
                metodoPago: METODOS_PAGO[0],
                observacion: '',
              });
            }}
          >
            Registrar otro cobro
          </Button>
          <Button type="button" variant="outline" onClick={onClose}>
            Cerrar
          </Button>
          <Button asChild>
            <Link
              to={`/pagos/${createdPago.idPago}/comprobante`}
              onClick={onClose}
            >
              <Printer aria-hidden="true" />
              Ver / Imprimir comprobante
            </Link>
          </Button>
        </DialogFooter>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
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

      <div className="space-y-2">
        <Label htmlFor="pago-paciente">
          Paciente <span className="text-rose-500">*</span>
        </Label>
        <Controller
          control={control}
          name="idPaciente"
          render={({ field }) => (
            <PacienteSearchSelect
              id="pago-paciente"
              value={field.value > 0 ? field.value : undefined}
              onValueChange={(id) => {
                const nextId = id ?? 0;
                field.onChange(nextId);
                if (!lockTurno) {
                  setValue('idTurno', null);
                }
              }}
              disabled={lockPaciente || registrarMutation.isPending}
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

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="pago-concepto">
            Concepto <span className="text-rose-500">*</span>
          </Label>
          <Controller
            control={control}
            name="idConcepto"
            render={({ field }) => (
              <Select
                value={field.value > 0 ? String(field.value) : ''}
                onValueChange={(val) => field.onChange(Number(val))}
                disabled={conceptosLoading || registrarMutation.isPending}
              >
                <SelectTrigger
                  id="pago-concepto"
                  aria-invalid={Boolean(errors.idConcepto)}
                >
                  <SelectValue
                    placeholder={
                      conceptosLoading
                        ? 'Cargando conceptos…'
                        : 'Seleccioná un concepto'
                    }
                  />
                </SelectTrigger>
                <SelectContent>
                  {(conceptos ?? []).map((concepto) => (
                    <SelectItem key={concepto.id} value={String(concepto.id)}>
                      {concepto.descripcion}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.idConcepto ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.idConcepto.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="pago-turno">Turno asociado (opcional)</Label>
          {lockTurno && defaultTurnoId ? (
            <div className="flex h-10 items-center justify-between rounded-lg border border-sky-200 bg-sky-50 px-3 text-sm text-sky-900">
              <span className="font-medium tabular-nums">
                Turno #{defaultTurnoId}
              </span>
              <Badge
                variant="outline"
                className="border-sky-300 bg-white text-sky-800"
              >
                Vinculado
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
                    watchedPacienteId <= 0 || registrarMutation.isPending
                  }
                >
                  <SelectTrigger
                    id="pago-turno"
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
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="pago-monto">
            Monto <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="pago-monto"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            className="tabular-nums"
            aria-invalid={Boolean(errors.monto)}
            disabled={registrarMutation.isPending}
            {...register('monto', { valueAsNumber: true })}
          />
          {errors.monto ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.monto.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="pago-metodo">
            Método de pago <span className="text-rose-500">*</span>
          </Label>
          <Controller
            control={control}
            name="metodoPago"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={registrarMutation.isPending}
              >
                <SelectTrigger
                  id="pago-metodo"
                  aria-invalid={Boolean(errors.metodoPago)}
                >
                  <SelectValue placeholder="Seleccioná método de pago" />
                </SelectTrigger>
                <SelectContent>
                  {METODOS_PAGO.map((metodo) => (
                    <SelectItem key={metodo} value={metodo}>
                      {metodo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
          {errors.metodoPago ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.metodoPago.message}
            </p>
          ) : null}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="pago-observacion">Observación</Label>
          <span className="text-xs text-slate-400 tabular-nums">
            {observacionValue.length}/1000
          </span>
        </div>
        <Textarea
          id="pago-observacion"
          rows={3}
          maxLength={1000}
          placeholder="Referencia de operación, obra social o detalle adicional (opcional)…"
          aria-invalid={Boolean(errors.observacion)}
          disabled={registrarMutation.isPending}
          {...register('observacion')}
        />
        {errors.observacion ? (
          <p className="text-xs font-medium text-rose-600">
            {errors.observacion.message}
          </p>
        ) : null}
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
          aria-hidden="true"
        />
        <p>
          El cobro quedará registrado directamente en estado{' '}
          <strong>Aprobado (1)</strong>. La versión actual del sistema no permite
          editar ni reembolsar pagos una vez emitidos.
        </p>
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={registrarMutation.isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={registrarMutation.isPending}>
          {registrarMutation.isPending ? (
            <Loader2 className="animate-spin" aria-hidden="true" />
          ) : (
            <CreditCard aria-hidden="true" />
          )}
          Confirmar cobro
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RegistrarPagoDialog({
  open,
  onOpenChange,
  defaultPacienteId,
  lockPaciente = false,
  defaultTurnoId,
  lockTurno = false,
  onSuccess,
}: RegistrarPagoDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registrar cobro</DialogTitle>
          <DialogDescription>
            Asentá un pago de consulta, estudio o práctica médica y emití su
            comprobante digital.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <RegistrarPagoForm
            onClose={() => onOpenChange(false)}
            defaultPacienteId={defaultPacienteId}
            lockPaciente={lockPaciente}
            defaultTurnoId={defaultTurnoId}
            lockTurno={lockTurno}
            onSuccess={onSuccess}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
