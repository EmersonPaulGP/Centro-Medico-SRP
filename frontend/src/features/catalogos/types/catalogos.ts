export interface PaisDto {
  idPais: string; // ISO-3 CHAR(3) trimmed en el backend
  nombre: string;
}

export interface EspecialidadDto {
  idEspecialidad: number;
  nombre: string;
  descripcion?: string | null;
  activo: boolean;
}

export interface CatalogoGenericoDto {
  id: number;
  descripcion: string;
}

export interface CrearEspecialidadDto {
  nombre: string;
  descripcion?: string | null;
}
