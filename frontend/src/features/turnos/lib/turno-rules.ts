import { addHours, format, isValid, parseISO, startOfHour } from 'date-fns';
import { es } from 'date-fns/locale';
import { ESTADO_TURNO } from '@/lib/constants';

export function canEditEstadoTurno(idEstado: number): boolean {
  return idEstado !== ESTADO_TURNO.REALIZADO;
}

export function canCancelTurno(idEstado: number): boolean {
  return (
    idEstado !== ESTADO_TURNO.REALIZADO &&
    idEstado !== ESTADO_TURNO.CANCELADO &&
    idEstado !== ESTADO_TURNO.ANULADO
  );
}

export function getDisabledEstadoReason(idEstado: number): string | undefined {
  if (idEstado === ESTADO_TURNO.REALIZADO) {
    return 'No es posible modificar el estado de un turno ya realizado.';
  }
  return undefined;
}

export function getDisabledCancelarReason(idEstado: number): string | undefined {
  switch (idEstado) {
    case ESTADO_TURNO.REALIZADO:
      return 'No es posible cancelar un turno que ya ha sido realizado.';
    case ESTADO_TURNO.CANCELADO:
      return 'El turno ya se encuentra cancelado.';
    case ESTADO_TURNO.ANULADO:
      return 'El turno ya se encuentra anulado.';
    default:
      return undefined;
  }
}

export function doesTurnoReleaseSlot(idEstado: number): boolean {
  return (
    idEstado === ESTADO_TURNO.CANCELADO || idEstado === ESTADO_TURNO.ANULADO
  );
}

/**
 * Devuelve un valor por defecto YYYY-MM-DDTHH:mm en hora local para <input type="datetime-local">.
 */
export function getDefaultTurnoDateTimeInput(baseDate = new Date()): string {
  const nextSlot = addHours(startOfHour(baseDate), 1);
  return format(nextSlot, "yyyy-MM-dd'T'HH:mm");
}

/**
 * Asegura formato ISO local YYYY-MM-DDTHH:mm:00 sin convertir a UTC.
 */
export function toBackendLocalDateTime(value: string): string {
  const trimmed = value.trim();
  return trimmed.length === 16 ? `${trimmed}:00` : trimmed;
}

export function formatTurnoHora(isoString: string): string {
  const parsed = parseISO(isoString);
  return isValid(parsed) ? format(parsed, 'HH:mm', { locale: es }) : '—';
}

export function formatTurnoDiaKey(isoString: string): string {
  const parsed = parseISO(isoString);
  return isValid(parsed) ? format(parsed, 'yyyy-MM-dd') : 'sin-fecha';
}

export function formatTurnoDiaHeading(diaKey: string): string {
  if (diaKey === 'sin-fecha') {
    return 'Fecha sin especificar';
  }
  const parsed = parseISO(`${diaKey}T00:00:00`);
  if (!isValid(parsed)) {
    return diaKey;
  }
  const raw = format(parsed, "EEEE d 'de' MMMM 'de' yyyy", { locale: es });
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}
