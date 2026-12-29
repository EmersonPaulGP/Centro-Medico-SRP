export interface PacienteDto {
  idPaciente: number;
  dni: string;
  nombre: string;
  apellido: string;
  fNacimiento: string; // DateOnly: "YYYY-MM-DD"
  edad: number;
  domicilio: string;
  idPais: string;
  paisNombre: string;
  telefono?: string | null;
  email: string;
  observacion?: string | null;
  activo: boolean;
  fechaAlta: string;
  fechaModificacion?: string | null;
}

export interface CrearPacienteDto {
  dni: string;
  nombre: string;
  apellido: string;
  fNacimiento: string; // "YYYY-MM-DD"
  domicilio: string;
  idPais: string;
  telefono?: string | null;
  email: string;
  observacion?: string | null;
}

export type ActualizarPacienteDto = Omit<CrearPacienteDto, 'dni'>;

export interface CambiarEstadoPacienteResponseDto {
  idPaciente: number;
  activo: boolean;
}

export interface PacienteFiltroDto {
  busqueda?: string;
  idPais?: string;
  soloActivos?: boolean;
  pagina?: number;
  registrosPorPagina?: number;
}

export interface PacienteInfoDto {
  idPaciente: number;
  diabetico: boolean;
  implantes: boolean;
  alergias?: string | null;
  grupoSanguineo?: string | null;
  fechaModificacion?: string | null;
}

export interface GuardarPacienteInfoDto {
  diabetico: boolean;
  implantes: boolean;
  alergias?: string | null;
  grupoSanguineo?: string | null;
}
