import { useState } from 'react';
import { Info, Shield, UserCheck } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EmptyState, PageHeader, RolBadge } from '@/components/shared';
import type { UsuarioPerfilDto } from '@/features/auth';
import { RegistroUsuarioForm } from '@/features/usuarios/components/RegistroUsuarioForm';
import { ROLES_RBAC_META } from '@/features/usuarios/lib/roles-meta';
import { ROLES_LIST } from '@/lib/constants';

export function UsuariosAdminPage() {
  const [usuariosCreadosEnSesion, setUsuariosCreadosEnSesion] = useState<
    UsuarioPerfilDto[]
  >([]);

  const handleUsuarioRegistrado = (usuario: UsuarioPerfilDto) => {
    setUsuariosCreadosEnSesion((prev) => [usuario, ...prev]);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gestión de Usuarios"
        description="Registrá nuevas cuentas internas del centro médico asignando su rol RBAC."
      />

      <div
        role="note"
        className="flex items-start gap-2.5 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-sm text-sky-900"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-sky-600"
          aria-hidden="true"
        />
        <p className="text-xs leading-relaxed text-sky-800 sm:text-sm">
          La API actual expone únicamente el alta de cuentas mediante{' '}
          <code className="rounded bg-sky-100/80 px-1 py-0.5 font-mono text-xs">
            POST /api/v1/auth/registro
          </code>
          . El listado histórico global (
          <code className="rounded bg-sky-100/80 px-1 py-0.5 font-mono text-xs">
            GET /api/v1/usuarios
          </code>
          ), la edición y la desactivación de usuarios requieren futuros
          endpoints en el backend.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RegistroUsuarioForm onUsuarioRegistrado={handleUsuarioRegistrado} />
        </div>

        <div className="space-y-6 xl:col-span-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4 text-sky-600" aria-hidden="true" />
                Permisos por rol (RBAC)
              </CardTitle>
              <CardDescription>
                Políticas reales de autorización aplicadas en los controladores
                de la API.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {ROLES_LIST.map((rolKey) => {
                const meta = ROLES_RBAC_META[rolKey];
                return (
                  <div
                    key={meta.rol}
                    className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <RolBadge rol={meta.rol} />
                    </div>
                    <p className="text-slate-700">
                      <span className="font-semibold text-slate-900">
                        Permitido:
                      </span>{' '}
                      {meta.allowedModules}
                    </p>
                    <p className="text-slate-500">
                      <span className="font-semibold text-slate-700">
                        Restringido:
                      </span>{' '}
                      {meta.restrictedModules}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCheck
                  className="h-4 w-4 text-emerald-600"
                  aria-hidden="true"
                />
                Usuarios creados en esta sesión
              </CardTitle>
              <CardDescription>
                Confirmación en memoria de las cuentas dadas de alta durante
                esta sesión (sin conservar contraseñas).
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              {usuariosCreadosEnSesion.length === 0 ? (
                <EmptyState
                  icon={UserCheck}
                  title="Sin altas en esta sesión"
                  description="Cuando registres un nuevo usuario, aparecerá listado aquí con su ID y rol asignado."
                />
              ) : (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <Table>
                    <TableHeader>
                      <TableRow className="hover:bg-transparent">
                        <TableHead>ID</TableHead>
                        <TableHead>Usuario</TableHead>
                        <TableHead>Rol</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {usuariosCreadosEnSesion.map((usuario) => (
                        <TableRow key={usuario.idUsuario}>
                          <TableCell className="font-mono text-xs text-slate-500 tabular-nums">
                            #{usuario.idUsuario}
                          </TableCell>
                          <TableCell>
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900">
                                {usuario.nombre} {usuario.apellido}
                              </p>
                              <p className="truncate text-xs text-slate-500">
                                {usuario.email}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <RolBadge rol={usuario.rol} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
