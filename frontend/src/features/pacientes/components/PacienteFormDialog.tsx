import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { subDays } from 'date-fns';
import { AlertCircle, Loader2 } from 'lucide-react';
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
import { PaisSelect } from '@/features/catalogos';
import { ApiNormalizedError } from '@/lib/api-error';
import { toDateOnlyString } from '@/lib/date';
import {
  useCreatePacienteMutation,
  useUpdatePacienteMutation,
} from '@/features/pacientes/hooks/use-pacientes';
import {
  crearPacienteSchema,
  pacienteBaseSchema,
  type ActualizarPacienteFormValues,
  type CrearPacienteFormValues,
} from '@/features/pacientes/schemas/paciente-schema';
import type { PacienteDto } from '@/features/pacientes/types/pacientes';

const YESTERDAY = toDateOnlyString(subDays(new Date(), 1));
const MIN_BIRTH_DATE = '1900-01-02';

interface PacienteFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  paciente?: PacienteDto | null;
  onSuccess?: (paciente: PacienteDto) => void;
}

function CreatePacienteForm({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess?: (paciente: PacienteDto) => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const createMutation = useCreatePacienteMutation();

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CrearPacienteFormValues>({
    resolver: zodResolver(crearPacienteSchema),
    defaultValues: {
      dni: '',
      nombre: '',
      apellido: '',
      fNacimiento: '',
      domicilio: '',
      idPais: 'ARG',
      telefono: '',
      email: '',
      observacion: '',
    },
  });

  const onSubmit = async (values: CrearPacienteFormValues) => {
    setServerError(null);

    try {
      const created = await createMutation.mutateAsync({
        dni: values.dni.trim(),
        nombre: values.nombre.trim(),
        apellido: values.apellido.trim(),
        fNacimiento: values.fNacimiento,
        domicilio: values.domicilio.trim(),
        idPais: values.idPais.trim().toUpperCase(),
        telefono: values.telefono?.trim() || null,
        email: values.email.trim(),
        observacion: values.observacion?.trim() || null,
      });

      toast.success('Paciente registrado exitosamente.');
      onSuccess?.(created);
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        for (const field of [
          'dni',
          'nombre',
          'apellido',
          'fNacimiento',
          'domicilio',
          'idPais',
          'telefono',
          'email',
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
          'No se pudo registrar el paciente. Intentá nuevamente.',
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
          <Label htmlFor="pac-dni">
            DNI <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="pac-dni"
            placeholder="Ej. 40123456"
            className="tabular-nums"
            autoFocus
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
          <Label htmlFor="pac-fnac">
            Fecha de nacimiento <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="pac-fnac"
            type="date"
            min={MIN_BIRTH_DATE}
            max={YESTERDAY}
            aria-invalid={Boolean(errors.fNacimiento)}
            disabled={createMutation.isPending}
            {...register('fNacimiento')}
          />
          {errors.fNacimiento ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.fNacimiento.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="pac-nombre">
            Nombre <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="pac-nombre"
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
          <Label htmlFor="pac-apellido">
            Apellido <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="pac-apellido"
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

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="pac-domicilio">
            Domicilio <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="pac-domicilio"
            placeholder="Calle, número, localidad"
            aria-invalid={Boolean(errors.domicilio)}
            disabled={createMutation.isPending}
            {...register('domicilio')}
          />
          {errors.domicilio ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.domicilio.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="pac-pais">
            País <span className="text-rose-500">*</span>
          </Label>
          <Controller
            control={control}
            name="idPais"
            render={({ field }) => (
              <PaisSelect
                id="pac-pais"
                value={field.value}
                onValueChange={(val) => field.onChange(val ?? '')}
                ariaInvalid={Boolean(errors.idPais)}
                disabled={createMutation.isPending}
              />
            )}
          />
          {errors.idPais ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.idPais.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="pac-telefono">Teléfono (opcional)</Label>
          <Input
            id="pac-telefono"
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

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="pac-email">
            Correo electrónico <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="pac-email"
            type="email"
            placeholder="paciente@correo.com"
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

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="pac-obs">Observaciones (opcional)</Label>
          <Textarea
            id="pac-obs"
            rows={3}
            placeholder="Notas administrativas o de contacto…"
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
            'Registrar paciente'
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

function EditPacienteForm({
  paciente,
  onClose,
  onSuccess,
}: {
  paciente: PacienteDto;
  onClose: () => void;
  onSuccess?: (paciente: PacienteDto) => void;
}) {
  const [serverError, setServerError] = useState<string | null>(null);
  const updateMutation = useUpdatePacienteMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ActualizarPacienteFormValues>({
    resolver: zodResolver(pacienteBaseSchema),
    defaultValues: {
      nombre: paciente.nombre,
      apellido: paciente.apellido,
      fNacimiento: paciente.fNacimiento,
      domicilio: paciente.domicilio,
      idPais: paciente.idPais,
      telefono: paciente.telefono ?? '',
      email: paciente.email,
      observacion: paciente.observacion ?? '',
    },
  });

  useEffect(() => {
    reset({
      nombre: paciente.nombre,
      apellido: paciente.apellido,
      fNacimiento: paciente.fNacimiento,
      domicilio: paciente.domicilio,
      idPais: paciente.idPais,
      telefono: paciente.telefono ?? '',
      email: paciente.email,
      observacion: paciente.observacion ?? '',
    });
  }, [paciente, reset]);

  const onSubmit = async (values: ActualizarPacienteFormValues) => {
    setServerError(null);

    try {
      const updated = await updateMutation.mutateAsync({
        id: paciente.idPaciente,
        payload: {
          nombre: values.nombre.trim(),
          apellido: values.apellido.trim(),
          fNacimiento: values.fNacimiento,
          domicilio: values.domicilio.trim(),
          idPais: values.idPais.trim().toUpperCase(),
          telefono: values.telefono?.trim() || null,
          email: values.email.trim(),
          observacion: values.observacion?.trim() || null,
        },
      });

      toast.success('Datos del paciente actualizados exitosamente.');
      onSuccess?.(updated);
      onClose();
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        for (const field of [
          'nombre',
          'apellido',
          'fNacimiento',
          'domicilio',
          'idPais',
          'telefono',
          'email',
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
          'No se pudieron actualizar los datos del paciente. Intentá nuevamente.',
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
          <Label htmlFor="edit-pac-dni">DNI (solo lectura)</Label>
          <Input
            id="edit-pac-dni"
            value={paciente.dni}
            disabled
            className="tabular-nums"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-pac-fnac">
            Fecha de nacimiento <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="edit-pac-fnac"
            type="date"
            min={MIN_BIRTH_DATE}
            max={YESTERDAY}
            aria-invalid={Boolean(errors.fNacimiento)}
            disabled={updateMutation.isPending}
            {...register('fNacimiento')}
          />
          {errors.fNacimiento ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.fNacimiento.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-pac-nombre">
            Nombre <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="edit-pac-nombre"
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
          <Label htmlFor="edit-pac-apellido">
            Apellido <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="edit-pac-apellido"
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

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit-pac-domicilio">
            Domicilio <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="edit-pac-domicilio"
            aria-invalid={Boolean(errors.domicilio)}
            disabled={updateMutation.isPending}
            {...register('domicilio')}
          />
          {errors.domicilio ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.domicilio.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-pac-pais">
            País <span className="text-rose-500">*</span>
          </Label>
          <Controller
            control={control}
            name="idPais"
            render={({ field }) => (
              <PaisSelect
                id="edit-pac-pais"
                value={field.value}
                onValueChange={(val) => field.onChange(val ?? '')}
                ariaInvalid={Boolean(errors.idPais)}
                disabled={updateMutation.isPending}
              />
            )}
          />
          {errors.idPais ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.idPais.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-2">
          <Label htmlFor="edit-pac-telefono">Teléfono (opcional)</Label>
          <Input
            id="edit-pac-telefono"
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

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit-pac-email">
            Correo electrónico <span className="text-rose-500">*</span>
          </Label>
          <Input
            id="edit-pac-email"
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

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="edit-pac-obs">Observaciones (opcional)</Label>
          <Textarea
            id="edit-pac-obs"
            rows={3}
            aria-invalid={Boolean(errors.observacion)}
            disabled={updateMutation.isPending}
            {...register('observacion')}
          />
          {errors.observacion ? (
            <p className="text-xs font-medium text-rose-600">
              {errors.observacion.message}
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

export function PacienteFormDialog({
  open,
  onOpenChange,
  paciente = null,
  onSuccess,
}: PacienteFormDialogProps) {
  const isEdit = Boolean(paciente);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Editar datos del paciente' : 'Nuevo paciente'}
          </DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Actualizá los datos personales y de contacto. El DNI no puede modificarse.'
              : 'Completá la ficha personal del paciente. Los antecedentes clínicos podrán cargarse desde su perfil.'}
          </DialogDescription>
        </DialogHeader>

        {open ? (
          isEdit && paciente ? (
            <EditPacienteForm
              paciente={paciente}
              onClose={() => onOpenChange(false)}
              onSuccess={onSuccess}
            />
          ) : (
            <CreatePacienteForm
              onClose={() => onOpenChange(false)}
              onSuccess={onSuccess}
            />
          )
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
