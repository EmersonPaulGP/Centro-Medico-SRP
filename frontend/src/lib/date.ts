import { format, isValid, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

function parseDateSafe(value?: string | Date | null): Date | null {
  if (!value) {
    return null;
  }

  const date = value instanceof Date ? value : parseISO(value);
  return isValid(date) ? date : null;
}

export function formatDate(value?: string | Date | null): string {
  const date = parseDateSafe(value);
  return date ? format(date, 'dd/MM/yyyy', { locale: es }) : '—';
}

export function formatDateTime(value?: string | Date | null): string {
  const date = parseDateSafe(value);
  return date ? format(date, "dd/MM/yyyy 'a las' HH:mm", { locale: es }) : '—';
}

export function formatDateOnly(yyyyMmDd?: string | null): string {
  if (!yyyyMmDd) {
    return '—';
  }
  const date = parseISO(`${yyyyMmDd}T00:00:00`);
  return isValid(date) ? format(date, 'dd/MM/yyyy', { locale: es }) : yyyyMmDd;
}

export function toDateOnlyString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function toDayStartIso(date: Date | string): string {
  const base = typeof date === 'string' ? date : toDateOnlyString(date);
  return `${base}T00:00:00`;
}

export function toDayEndIso(date: Date | string): string {
  const base = typeof date === 'string' ? date : toDateOnlyString(date);
  return `${base}T23:59:59`;
}
