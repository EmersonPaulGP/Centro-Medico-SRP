import { useEffect, type ReactNode } from 'react';
import { Activity, Loader2 } from 'lucide-react';
import { ApiNormalizedError } from '@/lib/api-error';
import { getMeApi } from '@/features/auth/api/auth-api';
import { useAuthStore } from '@/features/auth/store/auth-store';

interface AuthBootstrapProps {
  children: ReactNode;
}

/**
 * Hidrata y valida la sesión JWT al iniciar o recargar la aplicación
 * invocando GET /api/v1/auth/me si existe un token vigente en almacenamiento.
 */
export function AuthBootstrap({ children }: AuthBootstrapProps) {
  const status = useAuthStore((state) => state.status);

  useEffect(() => {
    const store = useAuthStore.getState();

    if (store.status === 'authenticated' || store.status === 'unauthenticated') {
      return;
    }

    if (!store.token) {
      store.setStatus('unauthenticated');
      return;
    }

    if (store.isTokenExpired()) {
      store.clearSession('expired');
      return;
    }

    let cancelled = false;
    store.setStatus('loading');

    void getMeApi()
      .then((perfil) => {
        if (!cancelled) {
          useAuthStore.getState().setUser(perfil);
        }
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }

        const current = useAuthStore.getState();
        if (!current.token) {
          // Ya fue limpiado por el interceptor global de 401.
          return;
        }

        const isSessionInvalid =
          error instanceof ApiNormalizedError &&
          (error.status === 401 || error.status === 404);

        current.clearSession(isSessionInvalid ? 'expired' : 'logout');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (status === 'idle' || status === 'loading') {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4"
        role="status"
        aria-live="polite"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-sky-600 text-white shadow-xs">
          <Activity className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-sky-600" aria-hidden="true" />
          <span>Verificando sesión…</span>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
