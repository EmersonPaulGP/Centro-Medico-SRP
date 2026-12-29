import { Navigate, createBrowserRouter } from 'react-router-dom';
import {
  ForbiddenPage,
  LoginPage,
  ProtectedRoute,
  RoleGuard,
  RoleHomeRedirect,
} from '@/features/auth';
import { ModulePlaceholderPage } from '@/app/ModulePlaceholderPage';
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
        element: <RoleGuard allowedRoles={[ROLES.ADMINISTRADOR]} />,
        children: [
          {
            path: '/dashboard',
            element: (
              <ModulePlaceholderPage
                title="Dashboard Ejecutivo"
                description="Vista inicial del rol Administrador. Los indicadores y gráficos se implementarán en la Feature 010."
                featureRef="Feature 010 · Dashboard"
              />
            ),
          },
          {
            path: '/catalogos/especialidades',
            element: (
              <ModulePlaceholderPage
                title="Catálogo de Especialidades"
                description="Gestión administrativa de especialidades médicas. Se implementará en la Feature 004."
                featureRef="Feature 004 · Catálogos"
              />
            ),
          },
          {
            path: '/usuarios',
            element: (
              <ModulePlaceholderPage
                title="Gestión de Usuarios"
                description="Alta de cuentas con roles RBAC (exclusivo Administrador). Se implementará en la Feature 011."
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
            element: (
              <ModulePlaceholderPage
                title="Agenda de Turnos"
                description="Vista inicial de Recepcionista y Médico. La gestión completa de turnos se implementará en la Feature 007."
                featureRef="Feature 007 · Turnos"
              />
            ),
          },
          {
            path: '/pacientes',
            element: (
              <ModulePlaceholderPage
                title="Gestión de Pacientes"
                description="Directorio de pacientes y antecedentes clínicos. Se implementará en la Feature 006."
                featureRef="Feature 006 · Pacientes"
              />
            ),
          },
          {
            path: '/medicos',
            element: (
              <ModulePlaceholderPage
                title="Profesionales Médicos"
                description="Listado y administración del plantel médico. Se implementará en la Feature 005."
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
            element: (
              <ModulePlaceholderPage
                title="Historia Clínica"
                description="Registro y consulta inmutable de evoluciones clínicas (Administrador y Médico). Se implementará en la Feature 008."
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
            element: (
              <ModulePlaceholderPage
                title="Pagos y Facturación"
                description="Gestión de cobros, arqueo y comprobantes digitales (Administrador y Recepcionista). Se implementará en la Feature 009."
                featureRef="Feature 009 · Pagos"
              />
            ),
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
