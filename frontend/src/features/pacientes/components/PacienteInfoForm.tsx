import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CalendarClock, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { ErrorState, FormSkeleton } from '@/components/shared';
import { ApiNormalizedError } from '@/lib/api-error';
import { GRUPOS_SANGUINEOS } from '@/lib/constants';
import { formatDateTime } from '@/lib/date';
import { cn } from '@/lib/utils';
import {
  usePacienteInfoQuery,
  useSavePacienteInfoMutation,
} from '@/features/pacientes/hooks/use-pacientes';
import {
  pacienteInfoSchema,
  type PacienteInfoFormValues,
} from '@/features/pacientes/schemas/paciente-schema';

const EMPTY_BLOOD_GROUP = '__NONE__';
const ALERGIAS_MAX = 500;

interface PacienteInfoFormProps {
  idPaciente: number;
}

export function PacienteInfoForm({ idPaciente }: PacienteInfoFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    data: info,
    isLoading,
    error,
    refetch,
  } = usePacienteInfoQuery(idPaciente);
  const saveMutation = useSavePacienteInfoMutation(idPaciente);

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isDirty },
  } = useForm<PacienteInfoFormValues>({
    resolver: zodResolver(pacienteInfoSchema),
    defaultValues: {
      diabetico: false,
      implantes: false,
      alergias: '',
      grupoSanguineo: '',
    },
  });

  useEffect(() => {
    if (info) {
      reset({
        diabetico: info.diabetico,
        implantes: info.implantes,
        alergias: info.alergias ?? '',
        grupoSanguineo:
          info.grupoSanguineo &&
          GRUPOS_SANGUINEOS.includes(
            info.grupoSanguineo as (typeof GRUPOS_SANGUINEOS)[number],
          )
            ? (info.grupoSanguineo as (typeof GRUPOS_SANGUINEOS)[number])
            : '',
      });
    }
  }, [info, reset]);

  const alergiasValue = watch('alergias') ?? '';

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Antecedentes clínicos</CardTitle>
        </CardHeader>
        <CardContent>
          <FormSkeleton fields={4} />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <ErrorState
        message={
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar los antecedentes clínicos.'
        }
        onRetry={() => void refetch()}
      />
    );
  }

  const onSubmit = async (values: PacienteInfoFormValues) => {
    setServerError(null);

    try {
      const saved = await saveMutation.mutateAsync({
        diabetico: values.diabetico,
        implantes: values.implantes,
        alergias: values.alergias?.trim() || null,
        grupoSanguineo: values.grupoSanguineo || null,
      });

      reset({
        diabetico: saved.diabetico,
        implantes: saved.implantes,
        alergias: saved.alergias ?? '',
        grupoSanguineo:
          saved.grupoSanguineo &&
          GRUPOS_SANGUINEOS.includes(
            saved.grupoSanguineo as (typeof GRUPOS_SANGUINEOS)[number],
          )
            ? (saved.grupoSanguineo as (typeof GRUPOS_SANGUINEOS)[number])
            : '',
      });
      toast.success('Antecedentes clínicos guardados exitosamente.');
    } catch (err: unknown) {
      if (err instanceof ApiNormalizedError) {
        if (err.fieldErrors.alergias) {
          setError('alergias', {
            type: 'server',
            message: err.fieldErrors.alergias,
          });
        }
        if (err.fieldErrors.grupoSanguineo) {
          setError('grupoSanguineo', {
            type: 'server',
            message: err.fieldErrors.grupoSanguineo,
          });
        }
        setServerError(err.message);
      } else {
        setServerError(
          'No se pudieron guardar los antecedentes. Intentá nuevamente.',
        );
      }
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <CardTitle className="text-base">Antecedentes clínicos</CardTitle>
              <CardDescription>
                Ficha médica de base del paciente (se actualiza mediante
                guardado directo Upsert).
              </CardDescription>
            </div>
            {info?.fechaModificacion ? (
              <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 tabular-nums">
                <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                Actualizado: {formatDateTime(info.fechaModificacion)}
              </div>
            ) : (
              <span className="text-xs text-slate-400">
                Sin registro previo (valores por defecto)
              </span>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="space-y-0.5">
                <Label htmlFor="info-diabetico" className="cursor-pointer">
                  Paciente diabético
                </Label>
                <p className="text-xs text-slate-500">
                  Muestra alerta ámbar destacada en el perfil clínico.
                </p>
              </div>
              <Controller
                control={control}
                name="diabetico"
                render={({ field }) => (
                  <Switch
                    id="info-diabetico"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={saveMutation.isPending}
                  />
                )}
              />
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <div className="space-y-0.5">
                <Label htmlFor="info-implantes" className="cursor-pointer">
                  Posee implantes
                </Label>
                <p className="text-xs text-slate-500">
                  Prótesis, marcapasos o dispositivos implantables.
                </p>
              </div>
              <Controller
                control={control}
                name="implantes"
                render={({ field }) => (
                  <Switch
                    id="info-implantes"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={saveMutation.isPending}
                  />
                )}
              />
            </div>
          </div>

          <div className="max-w-xs space-y-2">
            <Label htmlFor="info-grupo-sanguineo">Grupo sanguíneo</Label>
            <Controller
              control={control}
              name="grupoSanguineo"
              render={({ field }) => (
                <Select
                  value={field.value || EMPTY_BLOOD_GROUP}
                  onValueChange={(val) =>
                    field.onChange(val === EMPTY_BLOOD_GROUP ? '' : val)
                  }
                  disabled={saveMutation.isPending}
                >
                  <SelectTrigger
                    id="info-grupo-sanguineo"
                    aria-invalid={Boolean(errors.grupoSanguineo)}
                  >
                    <SelectValue placeholder="Sin especificar" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={EMPTY_BLOOD_GROUP}>
                      Sin especificar
                    </SelectItem>
                    {GRUPOS_SANGUINEOS.map((grupo) => (
                      <SelectItem key={grupo} value={grupo}>
                        {grupo}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.grupoSanguineo ? (
              <p className="text-xs font-medium text-rose-600">
                {errors.grupoSanguineo.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="info-alergias">Alergias conocidas</Label>
              <span
                className={cn(
                  'text-xs tabular-nums',
                  alergiasValue.length >= ALERGIAS_MAX
                    ? 'font-medium text-rose-600'
                    : 'text-slate-400',
                )}
              >
                {alergiasValue.length}/{ALERGIAS_MAX}
              </span>
            </div>
            <Textarea
              id="info-alergias"
              rows={4}
              placeholder="Ej. Penicilina, ibuprofeno, látex… (dejar vacío si no registra alergias)"
              aria-invalid={Boolean(errors.alergias)}
              disabled={saveMutation.isPending}
              {...register('alergias')}
            />
            {errors.alergias ? (
              <p className="text-xs font-medium text-rose-600">
                {errors.alergias.message}
              </p>
            ) : null}
          </div>
        </CardContent>

        <CardFooter className="flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-xs text-slate-500">
            {isDirty
              ? 'Hay cambios sin guardar.'
              : 'Los antecedentes están sincronizados.'}
          </span>
          <Button
            type="submit"
            disabled={!isDirty || saveMutation.isPending}
          >
            {saveMutation.isPending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden="true" />
                Guardando…
              </>
            ) : (
              <>
                <Save aria-hidden="true" />
                Guardar antecedentes
              </>
            )}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
