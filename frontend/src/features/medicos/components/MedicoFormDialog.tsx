import { useEffect, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Loader2, Plus, Trash2 } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useEspecialidadesQuery } from '@/features/catalogos';
import { ApiNormalizedError } from '@/lib/api-error';
import {
  useCreateMedicoMutation,
  useUpdateMedicoMutation,
} from '@/features/medicos/hooks/use-medicos';
import {
  actualizarMedicoSchema,
  crearMedicoSchema,
  type ActualizarMedicoFormValues,
  type CrearMedicoFormValues,
} from '@/features/medicos/schemas/medico-schema';
import type { MedicoDetalleDto } from '@/features/medicos/types/medicos';

interface MedicoFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medico?: MedicoDetalleDto | null;
}

function CreateMedicoForm({ onClose }: { onClose: () => void }) {
  const [serverError, setServerError] = useState<string | null>(null);
  const createMutation = useCreateMedicoMutation();
  const { data: especialidadesCatalogo = [], isLoading: loadingEsp } =
    useEspecialidadesQuery(true);

  const {
    register,
    control,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm<CrearMedicoFormValues>({
    resolver: zodResolver(crearMedicoSchema),
    defaultValues: {
      matricula: '',
      dni: '',
      nombre: '',
      apellido: '',
      telefono: '',
      email: '',
      especialidades: [{ idEspecialidad: 0, descripcion: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'especialidades',
  });

  const selectedEspecialidades = watch('especialidades');

  const onSubmit = async (values: CrearMedicoFormValues) => {
    setServerError(null);

    try {
      await createMutation.mutateAsync({
        matricula: values.matricula.trim(),
        dni: values.dni.trim(),
        nombre: values.nombre.trim(),
        apellido: values.apellido.trim(),
        telefono: values.telefono?.trim() || null,
        email: values.email?.trim() || null,
        especialidades: values.especialidades.map((e) => ({
          idEspecialidad: e.idEspecialidad,
          descripcion: e.descripcion?.trim() || null,
        })),
      });

      toast.success('Médico registrado exitosamente.');
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        for (const field of [
          'matricula',
          'dni',
          'nombre',
          'apellido',
          'telefono',
          'email',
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
          'No se pudo registrar el médico. Intentá nuevamente.',
        );
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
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
        <div className="space-y-2">
          <Label htmlFor="med-matricula">
            Matrícula <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="med-matricula"
            placeholder="Ej. MN-98765"
            autoFocus
            aria-invalid={Boolean(errors.matricula)}
            disabled={createMutation.isPending}
            {...register('matricula')}
          />
          {errors.matricula ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.matricula.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="med-dni">
            DNI <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="med-dni"
            placeholder="Ej. 30123456"
            className="tabular-nums"
            aria-invalid={Boolean(errors.dni)}
            disabled={createMutation.isPending}
            {...register('dni')}
          />
          {errors.dni ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.dni.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="med-nombre">
            Nombre <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="med-nombre"
            placeholder="Nombre"
            aria-invalid={Boolean(errors.nombre)}
            disabled={createMutation.isPending}
            {...register('nombre')}
          />
          {errors.nombre ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.nombre.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="med-apellido">
            Apellido <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="med-apellido"
            placeholder="Apellido"
            aria-invalid={Boolean(errors.apellido)}
            disabled={createMutation.isPending}
            {...register('apellido')}
          />
          {errors.apellido ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.apellido.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="med-telefono">Teléfono (opcional)</Label>
          <Input
            id="med-telefono"
            placeholder="Ej. +54 11 5555-1234"
            aria-invalid={Boolean(errors.telefono)}
            disabled={createMutation.isPending}
            {...register('telefono')}
          />
          {errors.telefono ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.telefono.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="med-email">Correo electrónico (opcional)</Label>
          <Input
            id="med-email"
            type="email"
            placeholder="profesional@centromedico.com"
            aria-invalid={Boolean(errors.email)}
            disabled={createMutation.isPending}
            {...register('email')}
          />
          {errors.email ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.email.message}
            </p>
          ) : null}
        </div>
      </div>

      <Separator />

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium text-slate-900">
              Especialidades médicas <span className="text-rose-500">*</span>
            </p>
            <p className="text-xs text-slate-500">
              Asigná al menos una especialidad activa (subespecialidad opcional).
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ idEspecialidad: 0, descripcion: '' })}
            disabled={
              createMutation.isPending ||
              fields.length >= especialidadesCatalogo.length
            }
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Agregar
          </Button>
        </div>

        <div className="space-y-3">
          {fields.map((field, index) => {
            const currentId = selectedEspecialidades?.[index]?.idEspecialidad ?? 0;
            const takenIds = new Set(
              (selectedEspecialidades ?? [])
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
                    htmlFor={`med-esp-${index}`}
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
                          ctrlField.value && ctrlField.value > 0
                            ? String(ctrlField.value)
                            : ''
                        }
                        onValueChange={(val) => ctrlField.onChange(Number(val))}
                        disabled={createMutation.isPending || loadingEsp}
                      >
                        <SelectTrigger
                          id={`med-esp-${index}`}
                          aria-invalid={Boolean(rowError?.idEspecialidad)}
                        >
                          <SelectValue
                            placeholder={
                              loadingEsp
                                ? 'Cargando…'
                                : 'Seleccionar especialidad'
                            }
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {especialidadesCatalogo.map((esp) => {
                            const disabledOption =
                              takenIds.has(esp.idEspecialidad) &&
                              esp.idEspecialidad !== currentId;
                            return (
                              <SelectItem
                                key={esp.idEspecialidad}
                                value={String(esp.idEspecialidad)}
                                disabled={disabledOption}
                              >
                                {esp.nombre}
                              </SelectItem>
                            );
                          })}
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
                    htmlFor={`med-esp-desc-${index}`}
                    className="text-xs text-slate-600"
                  >
                    Subespecialidad / detalle
                  </Label>
                  <Input
                    id={`med-esp-desc-${index}`}
                    placeholder="Opcional (máx. 100)"
                    disabled={createMutation.isPending}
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
                    disabled={createMutation.isPending || fields.length <= 1}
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
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Registrando…
            </>
          ) : (
            'Registrar médico'
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

function EditMedicoForm({
  medico,
  onClose,
}: {
  medico: MedicoDetalleDto;
  onClose: () => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const updateMutation = useUpdateMedicoMutation();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ActualizarMedicoFormValues>({
    resolver: zodResolver(actualizarMedicoSchema),
    defaultValues: {
      nombre: medico.nombre,
      apellido: medico.apellido,
      telefono: medico.telefono ?? '',
      email: medico.email ?? '',
    },
  });

  useEffect(() => {
    reset({
      nombre: medico.nombre,
      apellido: medico.apellido,
      telefono: medico.telefono ?? '',
      email: medico.email ?? '',
    });
  }, [medico, reset]);

  const onSubmit = async (values: ActualizarMedicoFormValues) => {
    setServerError(null);

    try {
      await updateMutation.mutateAsync({
        id: medico.idMedico,
        payload: {
          nombre: values.nombre.trim(),
          apellido: values.apellido.trim(),
          telefono: values.telefono?.trim() || null,
          email: values.email?.trim() || null,
        },
      });

      toast.success('Datos del médico actualizados exitosamente.');
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        for (const field of [
          'nombre',
          'apellido',
          'telefono',
          'email',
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
          'No se pudo actualizar el médico. Intentá nuevamente.',
        );
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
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
        <div className="space-y-2">
          <Label htmlFor="edit-med-matricula">Matrícula (solo lectura)</Label>
          <Input
            id="edit-med-matricula"
            value={medico.matricula}
            disabled
            className="font-mono"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-med-dni">DNI (solo lectura)</Label>
          <Input
            id="edit-med-dni"
            value={medico.dni}
            disabled
            className="tabular-nums"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-med-nombre">
            Nombre <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="edit-med-nombre"
            aria-invalid={Boolean(errors.nombre)}
            disabled={updateMutation.isPending}
            {...register('nombre')}
          />
          {errors.nombre ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.nombre.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-med-apellido">
            Apellido <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="edit-med-apellido"
            aria-invalid={Boolean(errors.apellido)}
            disabled={updateMutation.isPending}
            {...register('apellido')}
          />
          {errors.apellido ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.apellido.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-med-telefono">Teléfono (opcional)</Label>
          <Input
            id="edit-med-telefono"
            aria-invalid={Boolean(errors.telefono)}
            disabled={updateMutation.isPending}
            {...register('telefono')}
          />
          {errors.telefono ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.telefono.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-med-email">Correo electrónico (opcional)</Label>
          <Input
            id="edit-med-email"
            type="email"
            aria-invalid={Boolean(errors.email)}
            disabled={updateMutation.isPending}
            {...register('email')}
          />
          {errors.email ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.email.message}
            </p>
          ) : null}
        </div>
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={updateMutation.isPending}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? (
            <>
              <Loader2 className="animate-spin" aria-hidden="true" />
              Guardando…
            </>
          ) : (
            'Guardar cambios'
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function MedicoFormDialog({
  open,
  onOpenChange,
  medico = null,
}: MedicoFormDialogProps) {
  const isEdit = Boolean(medico);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Editar datos del médico' : 'Nuevo médico'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Actualizá el nombre y los datos de contacto. La matrícula y el DNI no pueden modificarse.'
              : 'Completá los datos del profesional y asigná al menos una especialidad médica activa.'}
          </DialogDescription>
        </DialogHeader>

        {open ? (
          isEdit && medico ? (
            <EditMedicoForm
              medico={medico}
              onClose={() => onOpenChange(false)}
            />
          ) : (
            <CreateMedicoForm onClose={() => onOpenChange(false)} />
          )
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
