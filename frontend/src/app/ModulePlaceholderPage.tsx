import { Construction } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  EmptyState,
  PageHeader,
  RolBadge,
} from '@/components/shared';
import { RoleGate, useAuth } from '@/features/auth';
import { ROLES } from '@/lib/constants';

interface ModulePlaceholderPageProps {
  title: string;
  description: string;
  featureRef: string;
}

/**
 * Vista placeholder dentro del AppShell hasta que se implemente cada feature (004–011).
 */
export function ModulePlaceholderPage({
  title,
  description,
  featureRef,
}: ModulePlaceholderPageProps) {
  const { user, role } = useAuth();

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description={description}
        actions={<Badge variant="outline">{featureRef}</Badge>}
      />

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Módulo en preparación</CardTitle>
              <CardDescription>
                La navegación, protección RBAC y componentes base ya están listos.
              </CardDescription>
            </div>
            {role ? <RolBadge rol={role} /> : null}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <EmptyState
            icon={Construction}
            title={`Próximamente: ${featureRef}`}
            description={
              user
                ? `Sesión iniciada como ${user.nombre} ${user.apellido} (${user.email}).`
                : 'Iniciá sesión para continuar.'
            }
          />
          <RoleGate allow={[ROLES.ADMINISTRADOR]}>
            <p className="text-xs text-sky-700">
              Permisos administrativos detectados para este módulo.
            </p>
          </RoleGate>
        </CardContent>
      </Card>
    </div>
  );
}
