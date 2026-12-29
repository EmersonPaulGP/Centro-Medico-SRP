import { Link, useLocation } from 'react-router-dom';
import { LogOut, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ApiHealthBadge, RoleGate, useAuth } from '@/features/auth';
import { ROLES } from '@/lib/constants';

interface ModulePlaceholderPageProps {
  title: string;
  description: string;
  featureRef: string;
}

const QUICK_ROUTES = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/turnos', label: 'Turnos' },
  { path: '/pacientes', label: 'Pacientes' },
  { path: '/historias', label: 'Historias' },
  { path: '/pagos', label: 'Pagos' },
  { path: '/medicos', label: 'Médicos' },
  { path: '/catalogos/especialidades', label: 'Especialidades' },
  { path: '/usuarios', label: 'Usuarios' },
] as const;

/**
 * Vista temporal para validar redirección inicial, rutas protegidas y RBAC
 * (Feature 002) hasta que se implemente el AppShell (Feature 003) y cada módulo.
 */
export function ModulePlaceholderPage({
  title,
  description,
  featureRef,
}: ModulePlaceholderPageProps) {
  const location = useLocation();
  const { user, role, logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <Card className="w-full max-w-2xl shadow-sm">
        <CardHeader>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <Badge variant="outline">{featureRef}</Badge>
            {role ? (
              <Badge variant="default" className="gap-1">
                <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                {role}
              </Badge>
            ) : null}
          </div>
          <CardTitle className="text-2xl text-slate-900">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {user ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Usuario autenticado
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {user.nombre} {user.apellido}
              </p>
              <p className="font-mono text-xs text-slate-600">{user.email}</p>
            </div>
          ) : null}

          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Navegación de prueba RBAC
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_ROUTES.map((route) => {
                const isActive = location.pathname === route.path;
                return (
                  <Button
                    key={route.path}
                    asChild
                    variant={isActive ? 'default' : 'outline'}
                    size="sm"
                  >
                    <Link to={route.path}>{route.label}</Link>
                  </Button>
                );
              })}
            </div>
            <RoleGate allow={[ROLES.ADMINISTRADOR]}>
              <p className="pt-1 text-xs text-sky-700">
                Contenido visible exclusivamente para el rol Administrador
                (demo de RoleGate).
              </p>
            </RoleGate>
          </div>
        </CardContent>

        <CardFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <ApiHealthBadge />
          <Button type="button" variant="outline" size="sm" onClick={logout}>
            <LogOut aria-hidden="true" />
            Cerrar sesión
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
