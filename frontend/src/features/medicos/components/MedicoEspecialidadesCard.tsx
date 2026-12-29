import { useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Layers,
  Loader2,
  Plus,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { ConfirmDialog } from '@/components/shared';
import { RoleGate } from '@/features/auth';
import { useEspecialidadesQuery } from '@/features/catalogos';
import { ApiNormalizedError } from '@/lib/api-error';
import { ROLES } from '@/lib/constants';
import {
  useAsignarEspecialidadMutation,
  useReemplazarEspecialidadesMutation,
  useRemoverEspecialidadMutation,
} from '@/features/medicos/hooks/use-medicos';
import {
  asignarEspecialidadSchema,
  reemplazarEspecialidadesSchema,
  type AsignarEspecialidadFormValues,
  type ReemplazarEspecialidadesFormValues,
} from '@/features/medicos/schemas/medico-schema';
import type {
  EspecialidadAsignadaDto,
  MedicoDetalleDto,
} from '@/features/medicos/types/medicos';

interface MedicoEspecialidadesCardProps {
  medico: MedicoDetalleDto;
}

function AsignarEspecialidadDialog({
  open,
  onOpenChange,
  medico,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medico: MedicoDetalleDto;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const { data: catalogo = [], isLoading: loadingEsp } =
    useEspecialidadesQuery(true);
  const asignarMutation = useAsignarEspecialidadMutation();

  const assignedIds = useMemo(
    () => new Set(medico.especialidades.map((e) => e.idEspecialidad)),
    [medico.especialidades],
  );

  const disponibles = useMemo(
    () => catalogo.filter((e) => !assignedIds.has(e.idEspecialidad)),
    [catalogo, assignedIds],
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AsignarEspecialidadFormValues>({
    resolver: zodResolver(asignarEspecialidadSchema),
    defaultValues: {
      idEspecialidad: 0,
      descripcion: '',
    },
  });

  useEffect(() => {
    if (!open) {
      reset({ idEspecialidad: 0, descripcion: '' });
      setServerError(null);
    }
  }, [open, reset]);

  const onSubmit = async (values: AsignarEspecialidadFormValues) => {
    setServerError(null);

    try {
      await asignarMutation.mutateAsync({
        id: medico.idMedico,
        payload: {
          idEspecialidad: values.idEspecialidad,
          descripcion: values.descripcion?.trim() || null,
        },
      });
      toast.success('Especialidad asignada exitosamente.');
      onOpenChange(false);
    } catch (error: unknown) {
      setServerError(
        error instanceof ApiNormalizedError
          ? error.message
          : 'No se pudo asignar la especialidad.',
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Asignar especialidad</DialogTitle>
          <DialogDescription>
            Vinculá una especialidad médica activa adicional a {medico.nombre}{' '}
            {medico.apellido}.
          </DialogDescription>
        </DialogHeader>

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

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="asignar-esp-select">
              Especialidad <span className="text-rose-500">*</span>
            </Label>
            <Controller
              control={control}
              name="idEspecialidad"
              render={({ field }) => (
                <Select
                  value={field.value > 0 ? String(field.value) : ''}
                  onValueChange={(val) => field.onChange(Number(val))}
                  disabled={
                    asignarMutation.isPending ||
                    loadingEsp ||
                    disponibles.length === 0
                  }
                >
                  <SelectTrigger
                    id="asignar-esp-select"
                    aria-invalid={Boolean(errors.idEspecialidad)}
                  >
                    <SelectValue
                      placeholder={
                        loadingEsp
                          ? 'Cargando especialidades…'
                          : disponibles.length === 0
                            ? 'Ya tiene todas las especialidades activas'
                            : 'Seleccioná una especialidad'
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {disponibles.map((esp) => (
                      <SelectItem
                        key={esp.idEspecialidad}
                        value={String(esp.idEspecialidad)}
                      >
                        {esp.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.idEspecialidad ? (
              <p className="text-xs font-medium text-rose-600">
                {errors.idEspecialidad.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="asignar-esp-desc">
              Subespecialidad / detalle (opcional)
            </Label>
            <Input
              id="asignar-esp-desc"
              placeholder="Ej. Cardiología infantil (máx. 100)"
              disabled={asignarMutation.isPending}
              {...register('descripcion')}
            />
            {errors.descripcion ? (
              <p className="text-xs font-medium text-rose-600">
                {errors.descripcion.message}
              </p>
            ) : null}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={asignarMutation.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={asignarMutation.isPending || disponibles.length === 0}
            >
              {asignarMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Asignando…
                </>
              ) : (
                'Asignar especialidad'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ReemplazarEspecialidadesDialog({
  open,
  onOpenChange,
  medico,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medico: MedicoDetalleDto;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const { data: catalogo = [], isLoading: loadingEsp } =
    useEspecialidadesQuery(true);
  const reemplazarMutation = useReemplazarEspecialidadesMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<ReemplazarEspecialidadesFormValues>({
    resolver: zodResolver(reemplazarEspecialidadesSchema),
    defaultValues: {
      especialidades: medico.especialidades.map((e) => ({
        idEspecialidad: e.idEspecialidad,
        descripcion: e.descripcion ?? '',
      })),
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'especialidades',
  });

  const selectedList = watch('especialidades');

  useEffect(() => {
    if (open) {
      reset({
        especialidades:
          medico.especialidades.length > 0
            ? medico.especialidades.map((e) => ({
                idEspecialidad: e.idEspecialidad,
                descripcion: e.descripcion ?? '',
              }))
            : [{ idEspecialidad: 0, descripcion: '' }],
      });
      setServerError(null);
    }
  }, [open, medico, reset]);

  const onSubmit = async (values: ReemplazarEspecialidadesFormValues) => {
    setServerError(null);

    try {
      await reemplazarMutation.mutateAsync({
        id: medico.idMedico,
        especialidades: values.especialidades.map((e) => ({
          idEspecialidad: e.idEspecialidad,
          descripcion: e.descripcion?.trim() || null,
        })),
      });

      toast.success('Especialidades actualizadas exitosamente.');
      onOpenChange(false);
    } catch (error: unknown) {
      setServerError(
        error instanceof ApiNormalizedError
          ? error.message
          : 'No se pudieron reemplazar las especialidades.',
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Reemplazar especialidades</DialogTitle>
          <DialogDescription>
            Definí la lista completa de especialidades activas de{' '}
            {medico.nombre} {medico.apellido}. Debe conservar al menos una.
          </DialogDescription>
        </DialogHeader>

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

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => append({ idEspecialidad: 0, descripcion: '' })}
              disabled={
                reemplazarMutation.isPending || fields.length >= catalogo.length
              }
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Agregar fila
            </Button>
          </div>

          <div className="space-y-3">
            {fields.map((field, index) => {
              const currentId = selectedList?.[index]?.idEspecialidad ?? 0;
              const takenIds = new Set(
                (selectedList ?? [])
                  .map((s, i) => (i === index ? 0 : s.idEspecialidad))
                  .filter((id) => id > 0),
              );
              const rowError = errors.especialidades?.[index];

              return (
                <div
                  key={field.id}
                  className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3 sm:grid-cols-[1fr_1fr_auto]"
                >
                  <div className="space-y-1">
                    <Label
                      htmlFor={`rep-esp-${index}`}
                      className="text-xs text-slate-600"
                    >
                      Especialidad
                    </Label>
                    <Controller
                      control={control}
                      name={`especialidades.${index}.idEspecialidad`}
                      render={({ field: ctrlField }) => (
                        <Select
                          value={
                            ctrlField.value > 0 ? String(ctrlField.value) : ''
                          }
                          onValueChange={(val) =>
                            ctrlField.onChange(Number(val))
                          }
                          disabled={reemplazarMutation.isPending || loadingEsp}
                        >
                          <SelectTrigger id={`rep-esp-${index}`}>
                            <SelectValue placeholder="Seleccionar…" />
                          </SelectTrigger>
                          <SelectContent>
                            {catalogo.map((esp) => (
                              <SelectItem
                                key={esp.idEspecialidad}
                                value={String(esp.idEspecialidad)}
                                disabled={
                                  takenIds.has(esp.idEspecialidad) &&
                                  esp.idEspecialidad !== currentId
                                }
                              >
                                {esp.nombre}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {rowError?.idEspecialidad ? (
                      <p className="text-xs font-medium text-rose-600">
                        {rowError.idEspecialidad.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1">
                    <Label
                      htmlFor={`rep-esp-desc-${index}`}
                      className="text-xs text-slate-600"
                    >
                      Subespecialidad
                    </Label>
                    <Input
                      id={`rep-esp-desc-${index}`}
                      placeholder="Opcional"
                      disabled={reemplazarMutation.isPending}
                      {...register(`especialidades.${index}.descripcion`)}
                    />
                    {rowError?.descripcion ? (
                      <p className="text-xs font-medium text-rose-600">
                        {rowError.descripcion.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex items-end justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                      disabled={
                        reemplazarMutation.isPending || fields.length <= 1
                      }
                      aria-label="Quitar fila de especialidad"
                      className="text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {errors.especialidades?.message ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.especialidades.message}
            </p>
          ) : null}
          {errors.especialidades?.root?.message ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.especialidades.root.message}
            </p>
          ) : null}

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={reemplazarMutation.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={reemplazarMutation.isPending}>
              {reemplazarMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Guardando…
                </>
              ) : (
                'Guardar especialidades'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function MedicoEspecialidadesCard({
  medico,
}: MedicoEspecialidadesCardProps) {
  const [asignarOpen, setAsignarOpen] = useState(false);
  const [reemplazarOpen, setReemplazarOpen] = useState(false);
  const [toRemove, setToRemove] = useState<EspecialidadAsignadaDto | null>(null);

  const removerMutation = useRemoverEspecialidadMutation();
  const isOnlyOne = medico.especialidades.length <= 1;

  const handleConfirmRemove = async () => {
    if (!toRemove) {
      return;
    }

    try {
      await removerMutation.mutateAsync({
        id: medico.idMedico,
        idEspecialidad: toRemove.idEspecialidad,
      });
      toast.success(
        `Especialidad "${toRemove.nombre}" removida correctamente.`,
      );
      setToRemove(null);
    } catch (error: unknown) {
      toast.error(
        error instanceof ApiNormalizedError
          ? error.message
          : 'No se pudo remover la especialidad.',
      );
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-base">
            <Stethoscope className="h-4 w-4 text-sky-600" aria-hidden="true" />
            Especialidades asignadas
          </CardTitle>
          <CardDescription>
            {medico.especialidades.length}{' '}
            {medico.especialidades.length === 1
              ? 'especialidad registrada'
              : 'especialidades registradas'}
          </CardDescription>
        </div>

        <RoleGate allow={[ROLES.ADMINISTRADOR]}>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReemplazarOpen(true)}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Reemplazar todas
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setAsignarOpen(true)}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Asignar especialidad
            </Button>
          </div>
        </RoleGate>
      </CardHeader>

      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2">
          {medico.especialidades.map((esp) => (
            <div
              key={esp.idEspecialidad}
              className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-medium text-slate-900">{esp.nombre}</p>
                <p className="text-xs text-slate-500">
                  {esp.descripcion?.trim()
                    ? esp.descripcion
                    : 'Sin subespecialidad especificada'}
                </p>
              </div>

              <RoleGate allow={[ROLES.ADMINISTRADOR]}>
                {isOnlyOne ? (
                  <Tooltip delayDuration={150}>
                    <TooltipTrigger asChild>
                      <span tabIndex={0} className="inline-flex">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          disabled
                          aria-label={`No se puede remover ${esp.nombre}: es la única especialidad`}
                          className="h-8 w-8 text-slate-300"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      El médico debe conservar al menos una especialidad médica.
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setToRemove(esp)}
                    aria-label={`Remover especialidad ${esp.nombre}`}
                    className="h-8 w-8 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </RoleGate>
            </div>
          ))}
        </div>
      </CardContent>

      <RoleGate allow={[ROLES.ADMINISTRADOR]}>
        <AsignarEspecialidadDialog
          open={asignarOpen}
          onOpenChange={setAsignarOpen}
          medico={medico}
        />
        <ReemplazarEspecialidadesDialog
          open={reemplazarOpen}
          onOpenChange={setReemplazarOpen}
          medico={medico}
        />
        <ConfirmDialog
          open={Boolean(toRemove)}
          onOpenChange={(open) => {
            if (!open) {
              setToRemove(null);
            }
          }}
          title="Remover especialidad"
          description={
            toRemove
              ? `¿Confirmás remover "${toRemove.nombre}" del perfil de ${medico.nombre} ${medico.apellido}?`
              : ''
          }
          confirmLabel="Remover"
          variant="destructive"
          isLoading={removerMutation.isPending}
          onConfirm={() => void handleConfirmRemove()}
        />
      </RoleGate>
    </Card>
  );
}
