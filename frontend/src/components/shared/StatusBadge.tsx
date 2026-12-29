import { Badge } from '@/components/ui/badge';
import {
  ESTADO_PAGO,
  ESTADO_TURNO,
  ROLES,
  type Rol,
} from '@/lib/constants';
import { cn } from '@/lib/utils';

interface ActiveBadgeProps {
  activo: boolean;
  className?: string;
}

export function ActiveBadge({ activo, className }: ActiveBadgeProps) {
  return (
    <Badge
      variant={activo ? 'success' : 'secondary'}
      className={cn('whitespace-nowrap', className)}
    >
      {activo ? 'Activo' : 'Inactivo'}
    </Badge>
  );
}

interface TurnoEstadoBadgeProps {
  idEstado: number;
  descripcion?: string;
  className?: string;
}

const TURNO_ESTADO_MAP: Readonly<
  Record<number, { label: string; className: string }>
> = {
  [ESTADO_TURNO.PENDIENTE]: {
    label: 'Pendiente',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  [ESTADO_TURNO.REALIZADO]: {
    label: 'Realizado',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  [ESTADO_TURNO.CANCELADO]: {
    label: 'Cancelado',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  [ESTADO_TURNO.RECHAZADO]: {
    label: 'Rechazado',
    className: 'border-rose-300 bg-rose-100 text-rose-800',
  },
  [ESTADO_TURNO.POSTERGADO]: {
    label: 'Postergado',
    className: 'border-purple-200 bg-purple-50 text-purple-700',
  },
  [ESTADO_TURNO.ANULADO]: {
    label: 'Anulado',
    className: 'border-slate-200 bg-slate-100 text-slate-600',
  },
  [ESTADO_TURNO.DERIVADO]: {
    label: 'Derivado',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
};

export function TurnoEstadoBadge({
  idEstado,
  descripcion,
  className,
}: TurnoEstadoBadgeProps) {
  const meta = TURNO_ESTADO_MAP[idEstado] ?? {
    label: descripcion ?? `Estado ${idEstado}`,
    className: 'border-slate-200 bg-slate-100 text-slate-700',
  };

  return (
    <Badge
      variant="outline"
      className={cn('whitespace-nowrap', meta.className, className)}
    >
      {descripcion ?? meta.label}
    </Badge>
  );
}

interface PagoEstadoBadgeProps {
  idEstado: number;
  descripcion?: string;
  className?: string;
}

const PAGO_ESTADO_MAP: Readonly<
  Record<number, { label: string; className: string }>
> = {
  [ESTADO_PAGO.PENDIENTE]: {
    label: 'Pendiente',
    className: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  [ESTADO_PAGO.APROBADO]: {
    label: 'Aprobado',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  [ESTADO_PAGO.RECHAZADO]: {
    label: 'Rechazado',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  [ESTADO_PAGO.REEMBOLSADO]: {
    label: 'Reembolsado',
    className: 'border-purple-200 bg-purple-50 text-purple-700',
  },
};

export function PagoEstadoBadge({
  idEstado,
  descripcion,
  className,
}: PagoEstadoBadgeProps) {
  const meta = PAGO_ESTADO_MAP[idEstado] ?? {
    label: descripcion ?? `Estado ${idEstado}`,
    className: 'border-slate-200 bg-slate-100 text-slate-700',
  };

  return (
    <Badge
      variant="outline"
      className={cn('whitespace-nowrap', meta.className, className)}
    >
      {descripcion ?? meta.label}
    </Badge>
  );
}

interface RolBadgeProps {
  rol: Rol;
  className?: string;
}

const ROL_STYLE_MAP: Readonly<Record<Rol, string>> = {
  [ROLES.ADMINISTRADOR]: 'border-sky-200 bg-sky-50 text-sky-700',
  [ROLES.MEDICO]: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  [ROLES.RECEPCIONISTA]: 'border-indigo-200 bg-indigo-50 text-indigo-700',
};

export function RolBadge({ rol, className }: RolBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn('whitespace-nowrap', ROL_STYLE_MAP[rol], className)}
    >
      {rol}
    </Badge>
  );
}
