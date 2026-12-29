import { Navigate } from 'react-router-dom';
import {
  getHomeRouteForRole,
  useAuthStore,
} from '@/features/auth/store/auth-store';

export function RoleHomeRedirect() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getHomeRouteForRole(user.rol)} replace />;
}
