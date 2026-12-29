import {
  setAuthTokenProvider,
  setUnauthorizedHandler,
} from '@/lib/api-client';
import { useAuthStore } from '@/features/auth/store/auth-store';

/**
 * Conecta el store de autenticación con los interceptores de Axios
 * sin introducir dependencias circulares.
 */
export function setupAuthInterceptors(onUnauthorized: () => void): void {
  setAuthTokenProvider(() => useAuthStore.getState().token);

  setUnauthorizedHandler(() => {
    const { token, status, clearSession } = useAuthStore.getState();
    const hadSession = Boolean(token) || status === 'authenticated';

    if (!hadSession) {
      return;
    }

    clearSession('expired');
    onUnauthorized();
  });
}
