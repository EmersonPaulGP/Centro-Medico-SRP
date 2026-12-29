export { AuthBootstrap } from '@/features/auth/components/AuthBootstrap';
export { ProtectedRoute } from '@/features/auth/components/ProtectedRoute';
export { RoleGuard } from '@/features/auth/components/RoleGuard';
export { RoleGate } from '@/features/auth/components/RoleGate';
export { RoleHomeRedirect } from '@/features/auth/components/RoleHomeRedirect';
export { ApiHealthBadge } from '@/features/auth/components/ApiHealthBadge';
export { useAuth } from '@/features/auth/hooks/useAuth';
export { useLoginMutation } from '@/features/auth/hooks/useLoginMutation';
export { setupAuthInterceptors } from '@/features/auth/lib/setup-auth-interceptors';
export {
  AUTH_STORAGE_KEY,
  getHomeRouteForRole,
  useAuthStore,
} from '@/features/auth/store/auth-store';
export { loginApi, getMeApi, authKeys } from '@/features/auth/api/auth-api';
export {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/login-schema';
export type {
  AuthStatus,
  LoginRequestDto,
  LoginResponseDto,
  UsuarioPerfilDto,
} from '@/features/auth/types/auth';
export { LoginPage } from '@/features/auth/pages/LoginPage';
export { ForbiddenPage } from '@/features/auth/pages/ForbiddenPage';
