import type { Rol } from '@/lib/constants';

export interface RegistroUsuarioDto {
  email: string;
  password: string;
  nombre: string;
  apellido: string;
  rol: Rol;
}
