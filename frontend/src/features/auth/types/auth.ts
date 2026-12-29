import type { Rol } from '@/lib/constants';

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface UsuarioPerfilDto {
  idUsuario: number;
  email: string;
  nombre: string;
  apellido: string;
  rol: Rol;
}

export interface LoginResponseDto {
  token: string;
  tokenType: string;
  expiraEnSegundos: number;
  usuario: UsuarioPerfilDto;
}

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'unauthenticated';
