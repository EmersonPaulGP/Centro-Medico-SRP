export interface DashboardResumenDto {
  turnosHoyTotal: number;
  turnosHoyPendientes: number;
  turnosHoyRealizados: number;
  facturacionMesActual: number;
  pacientesActivosTotal: number;
  tasaCancelacionMes: number;
}

export interface TurnosPorEspecialidadDto {
  especialidad: string;
  totalTurnos: number;
  porcentaje: number;
}

export interface RecaudacionMensualDto {
  anio: number;
  mes: number;
  mesNombre: string;
  totalRecaudado: number;
}

export interface TurnoResumenDto {
  idTurno: number;
  fechaTurno: string;
  pacienteNombre: string;
  medicoNombre: string;
  estadoDescripcion: string;
}

export interface TurnosPorEspecialidadFiltro {
  mes?: number;
  anio?: number;
}
