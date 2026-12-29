import type { ReactNode } from 'react';
import type { Rol } from '@/lib/constants';
import { useAuthStore } from '@/features/auth/store/auth-store';

interface RoleGateProps {
  allow: readonly Rol[];
  children: ReactNode;
  fallback?: ReactNode;
}

/**
 * Componente declarativo para mostrar u ocultar controles/secciones según rol.
 */
export function RoleGate({ allow, children, fallback = null }: RoleGateProps) {
  const user = useAuthStore((state) => state.user);

  if (!user || !allow.includes(user.rol)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
