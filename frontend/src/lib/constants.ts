export const ROLES = {
  ADMINISTRADOR: 'Administrador',
  MEDICO: 'Medico',
  RECEPCIONISTA: 'Recepcionista',
} as const;

export type Rol = (typeof ROLES)[keyof typeof ROLES];

export const ROLES_LIST: readonly Rol[] = [
  ROLES.ADMINISTRADOR,
  ROLES.RECEPCIONISTA,
  ROLES.MEDICO,
] as const;

export const ESTADO_TURNO = {
  PENDIENTE: 0,
  REALIZADO: 1,
  CANCELADO: 2,
  RECHAZADO: 3,
  POSTERGADO: 4,
  ANULADO: 5,
  DERIVADO: 6,
} as const;

export type EstadoTurnoValue = (typeof ESTADO_TURNO)[keyof typeof ESTADO_TURNO];

export const ESTADO_PAGO = {
  PENDIENTE: 0,
  APROBADO: 1,
  RECHAZADO: 2,
  REEMBOLSADO: 3,
} as const;

export type EstadoPagoValue = (typeof ESTADO_PAGO)[keyof typeof ESTADO_PAGO];

export const METODOS_PAGO = [
  'Efectivo',
  'Tarjeta de Débito',
  'Tarjeta de Crédito',
  'Transferencia Bancaria',
  'Mercado Pago / Billetera Virtual',
] as const;

export type MetodoPago = (typeof METODOS_PAGO)[number];

export const GRUPOS_SANGUINEOS = [
  'A+',
  'A-',
  'B+',
  'B-',
  'AB+',
  'AB-',
  'O+',
  'O-',
] as const;

export type GrupoSanguineo = (typeof GRUPOS_SANGUINEOS)[number];
