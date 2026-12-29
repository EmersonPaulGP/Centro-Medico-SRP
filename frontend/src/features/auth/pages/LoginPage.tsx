import { useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Activity,
  AlertCircle,
  Clock,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiNormalizedError } from '@/lib/api-error';
import { ApiHealthBadge } from '@/features/auth/components/ApiHealthBadge';
import { DevSeedAccounts } from '@/features/auth/components/DevSeedAccounts';
import { useLoginMutation } from '@/features/auth/hooks/useLoginMutation';
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/login-schema';
import {
  getHomeRouteForRole,
  useAuthStore,
} from '@/features/auth/store/auth-store';

const APP_NAME = import.meta.env.VITE_APP_NAME || 'Centro Médico SRP';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const expiredMessage = useAuthStore((state) => state.expiredMessage);
  const clearExpiredMessage = useAuthStore(
    (state) => state.clearExpiredMessage,
  );

  const loginMutation = useLoginMutation();

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  if (status === 'authenticated' && user) {
    return <Navigate to={getHomeRouteForRole(user.rol)} replace />;
  }

  const showExpiredBanner =
    searchParams.get('expired') === '1' || expiredMessage;

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    clearExpiredMessage();

    try {
      const response = await loginMutation.mutateAsync(values);
      navigate(getHomeRouteForRole(response.usuario.rol), { replace: true });
    } catch (error: unknown) {
      if (error instanceof ApiNormalizedError) {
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
        setServerError(error.message);
      } else {
        setServerError(
          'No se pudo iniciar sesión. Intentá nuevamente en unos momentos.',
        );
      }
    }
  };

  const handleSelectSeed = (email: string, password: string) => {
    setValue('email', email, { shouldValidate: true });
    setValue('password', password, { shouldValidate: true });
    clearErrors();
    setServerError(null);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-sky-600 text-white shadow-xs">
              <Activity className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-2xl font-semibold tracking-tight text-slate-900">
                {APP_NAME}
              </CardTitle>
              <CardDescription className="text-sm text-slate-500">
                Sistema de Gestión Clínica y Administrativa
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {showExpiredBanner ? (
              <div
                className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm text-amber-900"
                role="status"
              >
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <p>Tu sesión ha expirado. Volvé a iniciar sesión.</p>
              </div>
            ) : null}

            {serverError ? (
              <div
                className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-900"
                role="alert"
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
                <Label htmlFor="login-email">Correo electrónico</Label>
                <Input
                  id="login-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoFocus
                  placeholder="usuario@centromedico.com"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={
                    errors.email ? 'login-email-error' : undefined
                  }
                  disabled={loginMutation.isPending}
                  {...register('email')}
                />
                {errors.email ? (
                  <p
                    id="login-email-error"
                    className="text-xs font-medium text-rose-600"
                    role="alert"
                  >
                    {errors.email.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Ingresá tu contraseña"
                    className="pr-10"
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? 'login-password-error' : undefined
                    }
                    disabled={loginMutation.isPending}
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
                    disabled={loginMutation.isPending}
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
                    id="login-password-error"
                    className="text-xs font-medium text-rose-600"
                    role="alert"
                  >
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <>
                    <Loader2 className="animate-spin" aria-hidden="true" />
                    Ingresando…
                  </>
                ) : (
                  <>
                    <ShieldCheck aria-hidden="true" />
                    Iniciar sesión
                  </>
                )}
              </Button>
            </form>

            {import.meta.env.DEV ? (
              <DevSeedAccounts onSelect={handleSelectSeed} />
            ) : null}
          </CardContent>

          <CardFooter className="flex flex-col gap-2 border-t border-slate-100 bg-slate-50/50 py-4 rounded-b-xl">
            <ApiHealthBadge />
            <p className="text-center text-[11px] text-slate-400">
              Acceso exclusivo para personal autorizado del centro médico.
            </p>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
