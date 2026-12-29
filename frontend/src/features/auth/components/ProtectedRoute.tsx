import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/features/auth/store/auth-store';

interface ProtectedRouteProps {
  children?: ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation();
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const expiredMessage = useAuthStore((state) => state.expiredMessage);

  const isAuthenticated = status === 'authenticated' && user !== null;

  if (!isAuthenticated) {
    const target = expiredMessage ? '/login?expired=1' : '/login';
    return <Navigate to={target} state={{ from: location }} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
