import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { ApiNormalizedError } from '@/lib/api-error';
import { cn } from '@/lib/utils';
import { useCreateEspecialidadMutation } from '@/features/catalogos/hooks/use-catalogos';
import {
  especialidadSchema,
  type EspecialidadFormValues,
} from '@/features/catalogos/schemas/especialidad-schema';

interface CrearEspecialidadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const NOMBRE_MAX = 60;
const DESCRIPCION_MAX = 200;

export function CrearEspecialidadDialog({
  open,
  onOpenChange,
}: CrearEspecialidadDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const createMutation = useCreateEspecialidadMutation();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setError,
    formState: { errors },
  } = useForm<EspecialidadFormValues>({
    resolver: zodResolver(especialidadSchema),
    defaultValues: {
      nombre: '',
      descripcion: '',
    },
  });

  const nombreValue = watch('nombre') ?? '';
  const descripcionValue = watch('descripcion') ?? '';

  useEffect(() => {
    if (!open) {
      reset({ nombre: '', descripcion: '' });
      setServerError(null);
    }
  }, [open, reset]);

  const onSubmit = async (values: EspecialidadFormValues) => {
    setServerError(null);

    try {
      const descripcionLimpia = values.descripcion?.trim();
      await createMutation.mutateAsync({
        nombre: values.nombre.trim(),
        descripcion: descripcionLimpia ? descripcionLimpia : null,
      });

      toast.success('Especialidad médica registrada exitosamente.');
      onOpenChange(false);
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        if (error.fieldErrors.nombre) {
          setError('nombre', {
            type: 'server',
            message: error.fieldErrors.nombre,
          });
        }
        if (error.fieldErrors.descripcion) {
          setError('descripcion', {
            type: 'server',
            message: error.fieldErrors.descripcion,
          });
        }
        setServerError(error.message);
      } else {
        setServerError(
          'No se pudo registrar la especialidad. Intentá nuevamente.',
        );
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nueva especialidad</DialogTitle>
          <DialogDescription>
            Registrá una nueva especialidad médica. Se creará en estado activa y
            estará disponible de inmediato para asignar a médicos y filtros.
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

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="esp-nombre">
                Nombre <span className="text-rose-500">*</span>
              </Label>
              <span
                className={cn(
                  'text-xs tabular-nums',
                  nombreValue.length >= NOMBRE_MAX
                    ? 'font-medium text-rose-600'
                    : 'text-slate-400',
                )}
              >
                {nombreValue.length}/{NOMBRE_MAX}
              </span>
            </div>
            <Input
              id="esp-nombre"
              placeholder="Ej. Dermatología"
              maxLength={NOMBRE_MAX + 10}
              autoFocus
              aria-invalid={Boolean(errors.nombre)}
              aria-describedby={errors.nombre ? 'esp-nombre-error' : undefined}
              disabled={createMutation.isPending}
              {...register('nombre')}
            />
            {errors.nombre ? (
              <p
                id="esp-nombre-error"
                role="alert"
                className="text-xs font-medium text-rose-600"
              >
                {errors.nombre.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="esp-descripcion">Descripción (opcional)</Label>
              <span
                className={cn(
                  'text-xs tabular-nums',
                  descripcionValue.length >= DESCRIPCION_MAX
                    ? 'font-medium text-rose-600'
                    : 'text-slate-400',
                )}
              >
                {descripcionValue.length}/{DESCRIPCION_MAX}
              </span>
            </div>
            <Textarea
              id="esp-descripcion"
              placeholder="Breve detalle de la especialidad médica…"
              rows={3}
              aria-invalid={Boolean(errors.descripcion)}
              aria-describedby={
                errors.descripcion ? 'esp-descripcion-error' : undefined
              }
              disabled={createMutation.isPending}
              {...register('descripcion')}
            />
            {errors.descripcion ? (
              <p
                id="esp-descripcion-error"
                role="alert"
                className="text-xs font-medium text-rose-600"
              >
                {errors.descripcion.message}
              </p>
            ) : null}
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createMutation.isPending}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Guardando…
                </>
              ) : (
                'Guardar especialidad'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
