import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '@/components/layout';
import {
  ForbiddenPage,
  LoginPage,
  ProtectedRoute,
  RoleGuard,
  RoleHomeRedirect,
} from '@/features/auth';
import { ModulePlaceholderPage } from '@/app/ModulePlaceholderPage';
import { NotFoundPage } from '@/app/NotFoundPage';
import { ROLES } from '@/lib/constants';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <RoleHomeRedirect />,
      },
      {
        path: '/acceso-denegado',
        element: <ForbiddenPage />,
      },
      {
        element: <AppShell />,
        children: [
          {
            element: <RoleGuard allowedRoles={[ROLES.ADMINISTRADOR]} />,
            children: [
              {
                path: '/dashboard',
                handle: { breadcrumb: 'Dashboard' },
                element: (
                  <ModulePlaceholderPage
                    title="Dashboard Ejecutivo"
                    description="Indicadores diarios, demanda por especialidad, recaudación mensual y próximos turnos."
                    featureRef="Feature 010 · Dashboard"
                  />
                ),
              },
              {
                path: '/catalogos/especialidades',
                handle: { breadcrumb: 'Especialidades' },
                element: (
                  <ModulePlaceholderPage
                    title="Catálogo de Especialidades"
                    description="Listado de especialidades activas e inactivas y registro de nuevas especialidades."
                    featureRef="Feature 004 · Catálogos"
                  />
                ),
              },
              {
                path: '/usuarios',
                handle: { breadcrumb: 'Usuarios' },
                element: (
                  <ModulePlaceholderPage
                    title="Gestión de Usuarios"
                    description="Alta de cuentas internas con asignación de rol RBAC."
                    featureRef="Feature 011 · Usuarios"
                  />
                ),
              },
            ],
          },
          {
            element: (
              <RoleGuard
                allowedRoles={[
                  ROLES.ADMINISTRADOR,
                  ROLES.RECEPCIONISTA,
                  ROLES.MEDICO,
                ]}
              />
            ),
            children: [
              {
                path: '/turnos',
                handle: { breadcrumb: 'Turnos y Agenda' },
                element: (
                  <ModulePlaceholderPage
                    title="Turnos y Agenda"
                    description="Programación de turnos médicos, estados y cancelaciones sin conflictos horarios."
                    featureRef="Feature 007 · Turnos"
                  />
                ),
              },
              {
                path: '/pacientes',
                handle: { breadcrumb: 'Pacientes' },
                element: (
                  <ModulePlaceholderPage
                    title="Pacientes"
                    description="Directorio de pacientes, búsqueda por DNI y antecedentes clínicos."
                    featureRef="Feature 006 · Pacientes"
                  />
                ),
              },
              {
                path: '/medicos',
                handle: { breadcrumb: 'Médicos' },
                element: (
                  <ModulePlaceholderPage
                    title="Médicos"
                    description="Plantel médico y asignación de especialidades. Solo lectura para Recepcionista y Médico."
                    featureRef="Feature 005 · Médicos"
                  />
                ),
              },
            ],
          },
          {
            element: (
              <RoleGuard allowedRoles={[ROLES.ADMINISTRADOR, ROLES.MEDICO]} />
            ),
            children: [
              {
                path: '/historias',
                handle: { breadcrumb: 'Historia Clínica' },
                element: (
                  <ModulePlaceholderPage
                    title="Historia Clínica"
                    description="Registro y consulta cronológica inmutable de evoluciones médicas."
                    featureRef="Feature 008 · Historia Clínica"
                  />
                ),
              },
            ],
          },
          {
            element: (
              <RoleGuard
                allowedRoles={[ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA]}
              />
            ),
            children: [
              {
                path: '/pagos',
                handle: { breadcrumb: 'Pagos y Caja' },
                element: (
                  <ModulePlaceholderPage
                    title="Pagos y Caja"
                    description="Registro de cobros, arqueo diario y emisión de comprobantes imprimibles."
                    featureRef="Feature 009 · Pagos"
                  />
                ),
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
