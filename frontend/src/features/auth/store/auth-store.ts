import { create } from 'zustand';
import { queryClient } from '@/app/query-client';
import { ROLES, type Rol } from '@/lib/constants';
import type {
  AuthStatus,
  LoginResponseDto,
  UsuarioPerfilDto,
} from '@/features/auth/types/auth';

export const AUTH_STORAGE_KEY = 'cm_srp_auth';

interface StoredAuthPayload {
  token: string;
  expiresAt: number;
}

function readStoredAuth(): StoredAuthPayload | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'token' in parsed &&
      'expiresAt' in parsed &&
      typeof (parsed as { token: unknown }).token === 'string' &&
      typeof (parsed as { expiresAt: unknown }).expiresAt === 'number'
    ) {
      const payload = parsed as StoredAuthPayload;
      if (!payload.token.trim() || !Number.isFinite(payload.expiresAt)) {
        return null;
      }
      return payload;
    }

    return null;
  } catch {
    return null;
  }
}

function writeStoredAuth(payload: StoredAuthPayload): void {
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Si localStorage no está disponible, la sesión sigue en memoria.
  }
}

function removeStoredAuth(): void {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignorar errores de acceso a localStorage.
  }
}

export function getHomeRouteForRole(rol: Rol): string {
  switch (rol) {
    case ROLES.ADMINISTRADOR:
      return '/dashboard';
    case ROLES.RECEPCIONISTA:
      return '/turnos';
    case ROLES.MEDICO:
      return '/turnos';
    default:
      return '/login';
  }
}

interface AuthState {
  token: string | null;
  expiresAt: number | null;
  user: UsuarioPerfilDto | null;
  status: AuthStatus;
  expiredMessage: boolean;
  medicoIdPreferido: number | null;
  setSession: (loginResponse: LoginResponseDto) => void;
  setUser: (user: UsuarioPerfilDto) => void;
  setStatus: (status: AuthStatus) => void;
  setMedicoIdPreferido: (id: number | null) => void;
  clearExpiredMessage: () => void;
  clearSession: (reason?: 'logout' | 'expired') => void;
  isTokenExpired: () => boolean;
}

const initialStored = readStoredAuth();

export const useAuthStore = create<AuthState>((set, get) => ({
  token: initialStored?.token ?? null,
  expiresAt: initialStored?.expiresAt ?? null,
  user: null,
  status: initialStored ? 'idle' : 'unauthenticated',
  expiredMessage: false,
  medicoIdPreferido: null,

  setSession: (loginResponse) => {
    const expiresAt = Date.now() + loginResponse.expiraEnSegundos * 1000;
    writeStoredAuth({
      token: loginResponse.token,
      expiresAt,
    });

    set({
      token: loginResponse.token,
      expiresAt,
      user: loginResponse.usuario,
      status: 'authenticated',
      expiredMessage: false,
    });
  },

  setUser: (user) => {
    set({
      user,
      status: 'authenticated',
    });
  },

  setStatus: (status) => {
    set({ status });
  },

  setMedicoIdPreferido: (id) => {
    set({ medicoIdPreferido: id });
  },

  clearExpiredMessage: () => {
    set({ expiredMessage: false });
  },

  clearSession: (reason) => {
    removeStoredAuth();
    queryClient.clear();

    set({
      token: null,
      expiresAt: null,
      user: null,
      status: 'unauthenticated',
      expiredMessage: reason === 'expired',
      medicoIdPreferido: null,
    });
  },

  isTokenExpired: () => {
    const { expiresAt } = get();
    return !expiresAt || Date.now() >= expiresAt;
  },
}));
