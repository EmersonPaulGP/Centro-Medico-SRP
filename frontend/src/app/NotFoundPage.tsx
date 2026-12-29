import { ArrowLeft, Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useAuth } from '@/features/auth';

export function NotFoundPage() {
  const { isAuthenticated, homeRoute } = useAuth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <Card className="w-full max-w-md text-center shadow-sm">
        <CardHeader className="space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky-50 text-sky-600 ring-8 ring-sky-50/60">
            <Compass className="h-7 w-7" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">
              Error 404
            </p>
            <CardTitle className="text-xl text-slate-900">
              Página no encontrada
            </CardTitle>
            <CardDescription className="text-sm text-slate-600">
              La ruta que intentaste abrir no existe o fue movida dentro del
              sistema.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <p className="text-xs text-slate-500">
            Verificá la dirección en la barra del navegador o regresá a tu
            pantalla principal.
          </p>
        </CardContent>

        <CardFooter className="justify-center">
          <Button asChild>
            <Link to={isAuthenticated ? homeRoute : '/login'}>
              <ArrowLeft aria-hidden="true" />
              {isAuthenticated ? 'Volver al inicio' : 'Ir a iniciar sesión'}
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
