export interface HistoriaDetalleDto {
  idHistoria: number;
  fechaHistoria: string;
  idPaciente: number;
  pacienteNombreCompleto: string;
  pacienteDni: string;
  idMedico: number;
  medicoNombreCompleto: string;
  medicoMatricula: string;
  idTurno?: number | null;
  diagnostico?: string | null;
  observacion: string;
  fechaAlta: string;
}

export interface CrearHistoriaDto {
  idPaciente: number;
  idMedico: number;
  idTurno?: number | null;
  diagnostico?: string | null;
  observacion: string;
}

export interface HistoriaFiltroDto {
  idMedico?: number;
  desde?: string;
  hasta?: string;
  terminoBusqueda?: string;
  pagina?: number;
  registrosPorPagina?: number;
}
