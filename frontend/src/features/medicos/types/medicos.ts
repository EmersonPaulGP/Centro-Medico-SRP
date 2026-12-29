export interface EspecialidadAsignadaDto {
  idEspecialidad: number;
  nombre: string;
  descripcion?: string | null;
}

export interface AsignarEspecialidadDto {
  idEspecialidad: number;
  descripcion?: string | null;
}

export interface MedicoDetalleDto {
  idMedico: number;
  matricula: string;
  dni: string;
  nombre: string;
  apellido: string;
  telefono?: string | null;
  email?: string | null;
  activo: boolean;
  fechaAlta: string;
  fechaModificacion?: string | null;
  especialidades: EspecialidadAsignadaDto[];
}

export interface CrearMedicoDto {
  matricula: string;
  dni: string;
  nombre: string;
  apellido: string;
  telefono?: string | null;
  email?: string | null;
  especialidades: AsignarEspecialidadDto[];
}

export interface ActualizarMedicoDto {
  nombre: string;
  apellido: string;
  telefono?: string | null;
  email?: string | null;
}

export interface CambiarEstadoMedicoDto {
  activo: boolean;
}

export interface CambiarEstadoMedicoResponseDto {
  idMedico: number;
  activo: boolean;
}

export interface MedicoFiltroDto {
  busqueda?: string;
  idEspecialidad?: number;
  soloActivos?: boolean;
  pagina?: number;
  registrosPorPagina?: number;
}
