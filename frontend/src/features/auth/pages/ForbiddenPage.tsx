import { ArrowLeft, LogOut, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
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
import { useAuth } from '@/features/auth/hooks/useAuth';

export function ForbiddenPage() {
  const { user, role, homeRoute, logout } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md text-center shadow-sm">
        <CardHeader className="space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600 ring-8 ring-rose-50/60">
            <ShieldAlert className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <CardTitle className="text-xl text-slate-900">
              Acceso denegado (403)
            </CardTitle>
            <CardDescription className="text-sm text-slate-600">
              No tenés permisos suficientes para acceder a esta sección del
              sistema. Tu sesión permanece activa.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          {user && role ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Sesión actual
              </p>
              <p className="mt-1 font-medium text-slate-900">
                {user.nombre} {user.apellido}
              </p>
              <div className="mt-2 flex items-center justify-center gap-2">
                <span className="text-xs text-slate-500">Rol asignado:</span>
                <Badge variant="default">{role}</Badge>
              </div>
            </div>
          ) : null}
        </CardContent>

        <CardFooter className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild className="w-full sm:w-auto">
            <Link to={homeRoute}>
              <ArrowLeft aria-hidden="true" />
              Volver al inicio
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            onClick={logout}
          >
            <LogOut aria-hidden="true" />
            Cerrar sesión
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
