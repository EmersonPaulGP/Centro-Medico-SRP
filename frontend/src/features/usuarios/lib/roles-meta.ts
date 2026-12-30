import { ROLES, type Rol } from '@/lib/constants';

export interface RolMetaInfo {
  rol: Rol;
  shortDescription: string;
  allowedModules: string;
  restrictedModules: string;
}

export const ROLES_RBAC_META: Readonly<Record<Rol, RolMetaInfo>> = {
  [ROLES.ADMINISTRADOR]: {
    rol: ROLES.ADMINISTRADOR,
    shortDescription: 'Control total del sistema, analítica ejecutiva y altas administrativas.',
    allowedModules:
      'Dashboard ejecutivo, Especialidades (lectura y alta), Médicos (CRUD completo), Pacientes, Turnos, Historia Clínica, Pagos y Alta de Usuarios.',
    restrictedModules: 'Ninguno.',
  },
  [ROLES.RECEPCIONISTA]: {
    rol: ROLES.RECEPCIONISTA,
    shortDescription: 'Operación de admisión, agenda de turnos y gestión de caja.',
    allowedModules:
      'Catálogos y Médicos (solo lectura), Pacientes y Antecedentes, Turnos y Agenda (incl. próximos turnos), Pagos y Comprobantes.',
    restrictedModules:
      'Dashboard ejecutivo, Historia Clínica, alta de Especialidades, edición/baja de Médicos y Usuarios.',
  },
  [ROLES.MEDICO]: {
    rol: ROLES.MEDICO,
    shortDescription: 'Atención en consultorio, agenda clínica y evoluciones médicas.',
    allowedModules:
      'Catálogos y Médicos (solo lectura), Pacientes y Antecedentes, Turnos y Agenda, Historia Clínica (lectura y registro inmutable).',
    restrictedModules:
      'Dashboard ejecutivo, Pagos y Caja, alta de Especialidades, edición/baja de Médicos y Usuarios.',
  },
};
