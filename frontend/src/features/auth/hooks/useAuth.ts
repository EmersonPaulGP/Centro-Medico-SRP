import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Rol } from '@/lib/constants';
import {
  getHomeRouteForRole,
  useAuthStore,
} from '@/features/auth/store/auth-store';

export function useAuth() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const status = useAuthStore((state) => state.status);
  const expiredMessage = useAuthStore((state) => state.expiredMessage);
  const clearSession = useAuthStore((state) => state.clearSession);

  const role = user?.rol ?? null;
  const isAuthenticated = status === 'authenticated' && user !== null;
  const isLoading = status === 'idle' || status === 'loading';
  const homeRoute = user ? getHomeRouteForRole(user.rol) : '/login';

  const hasRole = useCallback(
    (...roles: Rol[]): boolean => {
      if (!role) {
        return false;
      }
      return roles.includes(role);
    },
    [role],
  );

  const logout = useCallback(() => {
    clearSession('logout');
    navigate('/login', { replace: true });
  }, [clearSession, navigate]);

  return {
    user,
    role,
    token,
    status,
    isAuthenticated,
    isLoading,
    expiredMessage,
    homeRoute,
    hasRole,
    logout,
  };
}
