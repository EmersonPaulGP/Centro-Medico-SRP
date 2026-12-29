import { Suspense, lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '@/components/layout';
import { DashboardRouteFallback } from '@/features/dashboard/components/DashboardRouteFallback';
import {
  ForbiddenPage,
  LoginPage,
  ProtectedRoute,
  RoleGuard,
  RoleHomeRedirect,
} from '@/features/auth';
import { EspecialidadesPage } from '@/features/catalogos';
import { HistoriasPage } from '@/features/historias';
import { MedicoDetailPage, MedicosListPage } from '@/features/medicos';
import { PacienteDetailPage, PacientesListPage } from '@/features/pacientes';
import { ComprobantePagoPage, PagosListPage } from '@/features/pagos';
import { TurnosPage } from '@/features/turnos';
import { ModulePlaceholderPage } from '@/app/ModulePlaceholderPage';
import { NotFoundPage } from '@/app/NotFoundPage';
import { ROLES } from '@/lib/constants';

const DashboardPage = lazy(() =>
  import('@/features/dashboard/pages/DashboardPage').then((module) => ({
    default: module.DashboardPage,
  })),
);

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
                  <Suspense fallback={<DashboardRouteFallback />}>
                    <DashboardPage />
                  </Suspense>
                ),
              },
              {
                path: '/catalogos/especialidades',
                handle: { breadcrumb: 'Especialidades' },
                element: <EspecialidadesPage />,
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
                element: <TurnosPage />,
              },
              {
                path: '/pacientes',
                handle: { breadcrumb: 'Pacientes' },
                element: <PacientesListPage />,
              },
              {
                path: '/pacientes/:id',
                handle: { breadcrumb: 'Ficha del paciente' },
                element: <PacienteDetailPage />,
              },
              {
                path: '/medicos',
                handle: { breadcrumb: 'Médicos' },
                element: <MedicosListPage />,
              },
              {
                path: '/medicos/:id',
                handle: { breadcrumb: 'Detalle del médico' },
                element: <MedicoDetailPage />,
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
                element: <HistoriasPage />,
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
                element: <PagosListPage />,
              },
              {
                path: '/pagos/:id/comprobante',
                handle: { breadcrumb: 'Comprobante' },
                element: <ComprobantePagoPage />,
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
