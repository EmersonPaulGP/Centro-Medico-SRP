export interface PagoDetalleDto {
  idPago: number;
  fecha: string;
  idPaciente: number;
  pacienteNombreCompleto: string;
  pacienteDni: string;
  idTurno?: number | null;
  idConcepto: number;
  conceptoDescripcion: string;
  monto: number;
  idEstado: number; // 0..3 (EstadoPagoEnum)
  estadoDescripcion: string;
  metodoPago?: string | null;
  observacion?: string | null;
}

export interface RegistrarPagoDto {
  idPaciente: number;
  idTurno?: number | null;
  idConcepto: number;
  monto: number;
  metodoPago: string;
  observacion?: string | null;
}

export interface ComprobantePagoDto {
  numeroComprobante: number;
  fechaEmision: string;
  centroMedicoNombre: string;
  centroMedicoCuit: string;
  centroMedicoDireccion: string;
  idPaciente: number;
  pacienteNombre: string;
  pacienteDni: string;
  pacienteDomicilio: string;
  idConcepto: number;
  concepto: string;
  idTurno?: number | null;
  subtotal: number;
  total: number;
  metodoPago: string;
  observacion?: string | null;
}

export interface PagoFiltroDto {
  idPaciente?: number;
  idConcepto?: number;
  idEstado?: number;
  desde?: string;
  hasta?: string;
  pagina?: number;
  registrosPorPagina?: number;
}
