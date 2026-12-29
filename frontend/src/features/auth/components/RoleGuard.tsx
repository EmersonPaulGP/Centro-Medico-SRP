import type { ReactNode } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import type { Rol } from '@/lib/constants';
import { useAuthStore } from '@/features/auth/store/auth-store';

interface RoleGuardProps {
  allowedRoles: readonly Rol[];
  children?: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);

  if (status !== 'authenticated' || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.rol)) {
    return <Navigate to="/acceso-denegado" replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
