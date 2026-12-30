import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  UserPlus,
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { UsuarioPerfilDto } from '@/features/auth';
import { useRegistrarUsuarioMutation } from '@/features/usuarios/hooks/use-registrar-usuario';
import { ROLES_RBAC_META } from '@/features/usuarios/lib/roles-meta';
import {
  registroUsuarioSchema,
  type RegistroUsuarioFormValues,
} from '@/features/usuarios/schemas/registro-usuario-schema';
import { ApiNormalizedError } from '@/lib/api-error';
import { ROLES, ROLES_LIST } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface RegistroUsuarioFormProps {
  onUsuarioRegistrado?: (usuario: UsuarioPerfilDto) => void;
}

const NOMBRE_MAX = 50;
const APELLIDO_MAX = 50;
const EMAIL_MAX = 100;

function generateTemporaryPassword(length = 12): string {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnopqrstuvwxyz';
  const digits = '23456789';
  const symbols = '!@#$%*?';
  const all = upper + lower + digits + symbols;

  const pick = (charset: string): string => {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    return charset[buf[0] % charset.length];
  };

  const chars = [pick(upper), pick(lower), pick(digits), pick(symbols)];
  while (chars.length < length) {
    chars.push(pick(all));
  }

  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1);
    window.crypto.getRandomValues(buf);
    const j = buf[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

export function RegistroUsuarioForm({
  onUsuarioRegistrado,
}: RegistroUsuarioFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const registrarMutation = useRegistrarUsuarioMutation();

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<RegistroUsuarioFormValues>({
    resolver: zodResolver(registroUsuarioSchema),
    defaultValues: {
      nombre: '',
      apellido: '',
      email: '',
      password: '',
      confirmPassword: '',
      rol: ROLES.RECEPCIONISTA,
    },
  });

  const nombreValue = watch('nombre') ?? '';
  const apellidoValue = watch('apellido') ?? '';
  const passwordValue = watch('password') ?? '';
  const selectedRol = watch('rol');
  const selectedRolMeta = ROLES_RBAC_META[selectedRol];

  const handleGeneratePassword = () => {
    const generated = generateTemporaryPassword(12);
    setValue('password', generated, { shouldValidate: true, shouldDirty: true });
    setValue('confirmPassword', generated, {
      shouldValidate: true,
      shouldDirty: true,
    });
    clearErrors(['password', 'confirmPassword']);
    setShowPassword(true);
    setShowConfirmPassword(true);
  };

  const handleCopyPassword = async () => {
    if (!passwordValue) {
      return;
    }

    try {
      await navigator.clipboard.writeText(passwordValue);
      toast.success('Contraseña temporal copiada al portapapeles.');
    } catch {
      toast.error('No se pudo copiar al portapapeles. Copiala manualmente.');
    }
  };

  const onSubmit = async (values: RegistroUsuarioFormValues) => {
    setServerError(null);

    try {
      const creado = await registrarMutation.mutateAsync({
        nombre: values.nombre.trim(),
        apellido: values.apellido.trim(),
        email: values.email.trim(),
        password: values.password,
        rol: values.rol,
      });

      reset({
        nombre: '',
        apellido: '',
        email: '',
        password: '',
        confirmPassword: '',
        rol: ROLES.RECEPCIONISTA,
      });
      setShowPassword(false);
      setShowConfirmPassword(false);

      toast.success(
        `Usuario ${creado.nombre} ${creado.apellido} (${creado.rol}) registrado exitosamente.`,
      );
      onUsuarioRegistrado?.(creado);
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
        if (error.fieldErrors.nombre) {
          setError('nombre', {
            type: 'server',
            message: error.fieldErrors.nombre,
          });
        }
        if (error.fieldErrors.apellido) {
          setError('apellido', {
            type: 'server',
            message: error.fieldErrors.apellido,
          });
        }
        if (error.fieldErrors.email) {
          setError('email', {
            type: 'server',
            message: error.fieldErrors.email,
          });
        }
        if (error.fieldErrors.password) {
          setError('password', {
            type: 'server',
            message: error.fieldErrors.password,
          });
        }
        if (error.fieldErrors.rol) {
          setError('rol', {
            type: 'server',
            message: error.fieldErrors.rol,
          });
        }

        if (
          !error.fieldErrors.email &&
          error.status === 400 &&
          error.message.toLowerCase().includes('correo')
        ) {
          setError('email', {
            type: 'server',
            message: error.message,
          });
        }

        setServerError(error.message);
      } else {
        setServerError(
          'No se pudo registrar el usuario. Intentá nuevamente en unos momentos.',
        );
      }
    }
  };

  const isPending = registrarMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <UserPlus className="h-5 w-5 text-sky-600" aria-hidden="true" />
          Alta de nuevo usuario
        </CardTitle>
        <CardDescription>
          Creá credenciales internas asignando el rol RBAC correspondiente. La
          contraseña se limpia automáticamente al completar el alta.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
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
          autoComplete="off"
          className="space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="usuario-nombre">
                  Nombre <span className="text-rose-500">*</span>
                </Label>
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    nombreValue.length > NOMBRE_MAX
                      ? 'font-medium text-rose-600'
                      : 'text-slate-400',
                  )}
                >
                  {nombreValue.length}/{NOMBRE_MAX}
                </span>
              </div>
              <Input
                id="usuario-nombre"
                placeholder="Ej. María"
                maxLength={NOMBRE_MAX + 10}
                autoFocus
                aria-invalid={Boolean(errors.nombre)}
                aria-describedby={
                  errors.nombre ? 'usuario-nombre-error' : undefined
                }
                disabled={isPending}
                {...register('nombre')}
              />
              {errors.nombre ? (
                <p
                  id="usuario-nombre-error"
                  role="alert"
                  className="text-xs font-medium text-rose-600"
                >
                  {errors.nombre.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="usuario-apellido">
                  Apellido <span className="text-rose-500">*</span>
                </Label>
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    apellidoValue.length > APELLIDO_MAX
                      ? 'font-medium text-rose-600'
                      : 'text-slate-400',
                  )}
                >
                  {apellidoValue.length}/{APELLIDO_MAX}
                </span>
              </div>
              <Input
                id="usuario-apellido"
                placeholder="Ej. González"
                maxLength={APELLIDO_MAX + 10}
                aria-invalid={Boolean(errors.apellido)}
                aria-describedby={
                  errors.apellido ? 'usuario-apellido-error' : undefined
                }
                disabled={isPending}
                {...register('apellido')}
              />
              {errors.apellido ? (
                <p
                  id="usuario-apellido-error"
                  role="alert"
                  className="text-xs font-medium text-rose-600"
                >
                  {errors.apellido.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="usuario-email">
              Correo electrónico <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="usuario-email"
              type="email"
              inputMode="email"
              autoComplete="off"
              maxLength={EMAIL_MAX + 10}
              placeholder="usuario@centromedico.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? 'usuario-email-error' : undefined
              }
              disabled={isPending}
              {...register('email')}
            />
            {errors.email ? (
              <p
                id="usuario-email-error"
                role="alert"
                className="text-xs font-medium text-rose-600"
              >
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="usuario-rol">
              Rol RBAC <span className="text-rose-500">*</span>
            </Label>
            <Controller
              name="rol"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isPending}
                >
                  <SelectTrigger
                    id="usuario-rol"
                    aria-invalid={Boolean(errors.rol)}
                    aria-describedby={
                      errors.rol ? 'usuario-rol-error' : 'usuario-rol-hint'
                    }
                  >
                    <SelectValue placeholder="Seleccioná un rol" />
                  </SelectTrigger>
                  <SelectContent>
                    {ROLES_LIST.map((rolItem) => (
                      <SelectItem key={rolItem} value={rolItem}>
                        {rolItem}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {selectedRolMeta ? (
              <p
                id="usuario-rol-hint"
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600"
              >
                <span className="font-semibold text-slate-800">
                  {selectedRolMeta.rol}:
                </span>{' '}
                {selectedRolMeta.shortDescription}
              </p>
            ) : null}
            {errors.rol ? (
              <p
                id="usuario-rol-error"
                role="alert"
                className="text-xs font-medium text-rose-600"
              >
                {errors.rol.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                Credenciales de acceso
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 bg-white text-xs"
                  onClick={handleGeneratePassword}
                  disabled={isPending}
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Generar contraseña
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 bg-white text-xs"
                  onClick={() => void handleCopyPassword()}
                  disabled={isPending || !passwordValue}
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copiar
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="usuario-password">
                  Contraseña <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="usuario-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Mínimo 6 caracteres"
                    className="bg-white pr-10"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'usuario-password-error' : undefined
                    }
                    disabled={isPending}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-slate-400 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                    aria-label={
                      showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'
                    }
                    aria-pressed={showPassword}
                    disabled={isPending}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p
                    id="usuario-password-error"
                    role="alert"
                    className="text-xs font-medium text-rose-600"
                  >
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="usuario-confirm-password">
                  Confirmar contraseña <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Input
                    id="usuario-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Repetí la contraseña"
                    className="bg-white pr-10"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={
                      errors.confirmPassword
                        ? 'usuario-confirm-password-error'
                        : undefined
                    }
                    disabled={isPending}
                    {...register('confirmPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-slate-400 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                    aria-label={
                      showConfirmPassword
                        ? 'Ocultar confirmación de contraseña'
                        : 'Mostrar confirmación de contraseña'
                    }
                    aria-pressed={showConfirmPassword}
                    disabled={isPending}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword ? (
                  <p
                    id="usuario-confirm-password-error"
                    role="alert"
                    className="text-xs font-medium text-rose-600"
                  >
                    {errors.confirmPassword.message}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Registrando usuario…
                </>
              ) : (
                <>
                  <ShieldCheck aria-hidden="true" />
                  Registrar usuario
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
