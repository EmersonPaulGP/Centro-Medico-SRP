export interface TurnoDetalleDto {
  idTurno: number;
  fechaTurno: string; // ISO-8601
  idEstado: number; // 0..6 (EstadoTurnoEnum)
  estadoDescripcion: string;
  idPaciente: number;
  pacienteNombreCompleto: string;
  pacienteDni: string;
  pacienteTelefono?: string | null;
  idMedico: number;
  medicoNombreCompleto: string;
  medicoMatricula: string;
  observacion?: string | null;
  fechaAlta: string;
  fechaModificacion?: string | null;
}

export interface AgendarTurnoDto {
  idPaciente: number;
  idMedico: number;
  fechaTurno: string; // ISO local "YYYY-MM-DDTHH:mm:00"
  observacion?: string | null;
}

export interface ActualizarEstadoTurnoDto {
  nuevoEstado: number;
  observacion?: string | null;
}

export interface CancelarTurnoDto {
  motivoCancelacion: string;
}

export interface TurnoFiltroAgendaDto {
  idMedico?: number;
  idPaciente?: number;
  fechaInicio?: string;
  fechaFin?: string;
  idEstado?: number;
  pagina?: number;
  registrosPorPagina?: number;
}
