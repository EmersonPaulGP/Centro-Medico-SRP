import {
  CalendarDays,
  CreditCard,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  Stethoscope,
  Tags,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { ROLES, type Rol } from '@/lib/constants';

export type NavSectionKey = 'operacion' | 'administracion';

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  allowedRoles: readonly Rol[];
  section: NavSectionKey;
}

export const NAV_SECTIONS: ReadonlyArray<{ key: NavSectionKey; label: string }> = [
  { key: 'operacion', label: 'Operación Clínica' },
  { key: 'administracion', label: 'Gestión y Caja' },
] as const;

export const NAV_ITEMS: readonly NavItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    allowedRoles: [ROLES.ADMINISTRADOR],
    section: 'operacion',
  },
  {
    label: 'Turnos y Agenda',
    to: '/turnos',
    icon: CalendarDays,
    allowedRoles: [ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA, ROLES.MEDICO],
    section: 'operacion',
  },
  {
    label: 'Pacientes',
    to: '/pacientes',
    icon: Users,
    allowedRoles: [ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA, ROLES.MEDICO],
    section: 'operacion',
  },
  {
    label: 'Historia Clínica',
    to: '/historias',
    icon: FileText,
    allowedRoles: [ROLES.ADMINISTRADOR, ROLES.MEDICO],
    section: 'operacion',
  },
  {
    label: 'Médicos',
    to: '/medicos',
    icon: Stethoscope,
    // MedicosController permite lectura (GET) a los 3 roles y mutaciones solo a Administrador.
    allowedRoles: [ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA, ROLES.MEDICO],
    section: 'administracion',
  },
  {
    label: 'Pagos y Caja',
    to: '/pagos',
    icon: CreditCard,
    allowedRoles: [ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA],
    section: 'administracion',
  },
  {
    label: 'Especialidades',
    to: '/catalogos/especialidades',
    icon: Tags,
    allowedRoles: [ROLES.ADMINISTRADOR],
    section: 'administracion',
  },
  {
    label: 'Usuarios',
    to: '/usuarios',
    icon: ShieldCheck,
    allowedRoles: [ROLES.ADMINISTRADOR],
    section: 'administracion',
  },
] as const;

export const ROUTE_LABELS: Readonly<Record<string, string>> = {
  dashboard: 'Dashboard',
  turnos: 'Turnos y Agenda',
  pacientes: 'Pacientes',
  historias: 'Historia Clínica',
  medicos: 'Médicos',
  pagos: 'Pagos y Caja',
  catalogos: 'Catálogos',
  especialidades: 'Especialidades',
  usuarios: 'Usuarios',
  comprobante: 'Comprobante',
  'acceso-denegado': 'Acceso denegado',
};
