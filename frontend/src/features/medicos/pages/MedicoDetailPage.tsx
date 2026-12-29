import { useState } from 'react';
import {
  CalendarClock,
  IdCard,
  Mail,
  Pencil,
  Phone,
  RotateCcw,
  UserX,
} from 'lucide-react';
import { useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ActiveBadge,
  ConfirmDialog,
  ErrorState,
  PageHeader,
} from '@/components/shared';
import { RoleGate } from '@/features/auth';
import { ApiNormalizedError } from '@/lib/api-error';
import { ROLES } from '@/lib/constants';
import { formatDateTime } from '@/lib/date';
import { MedicoEspecialidadesCard } from '@/features/medicos/components/MedicoEspecialidadesCard';
import { MedicoFormDialog } from '@/features/medicos/components/MedicoFormDialog';
import {
  useBajaMedicoMutation,
  useMedicoDetailQuery,
  useToggleMedicoEstadoMutation,
} from '@/features/medicos/hooks/use-medicos';

export function MedicoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const medicoId = Number(id);

  const [editOpen, setEditOpen] = useState(false);
  const [bajaOpen, setBajaOpen] = useState(false);
  const [reactivarOpen, setReactivarOpen] = useState(false);

  const { data: medico, isLoading, error, refetch } =
    useMedicoDetailQuery(medicoId);
  const bajaMutation = useBajaMedicoMutation();
  const toggleEstadoMutation = useToggleMedicoEstadoMutation();

  if (!Number.isInteger(medicoId) || medicoId <= 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Perfil del médico" backTo="/medicos" />
        <ErrorState
          title="Identificador inválido"
          message="El identificador de médico indicado en la URL no es válido."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-72" />
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !medico) {
    return (
      <div className="space-y-6">
        <PageHeader title="Perfil del médico" backTo="/medicos" />
        <ErrorState
          title={
            error instanceof ApiNormalizedError && error.status === 404
              ? 'Médico no encontrado'
              : 'No se pudo cargar el perfil del médico'
          }
          message={
            error instanceof Error
              ? error.message
              : 'Verificá que el profesional exista e intentá nuevamente.'
          }
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const handleConfirmBaja = async () => {
    try {
      await bajaMutation.mutateAsync(medico.idMedico);
      toast.success(
        'Baja lógica realizada. El médico ya no estará disponible para nuevas citas.',
      );
      setBajaOpen(false);
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiNormalizedError
          ? err.message
          : 'No se pudo dar de baja al médico.',
      );
    }
  };

  const handleConfirmReactivar = async () => {
    try {
      await toggleEstadoMutation.mutateAsync({
        id: medico.idMedico,
        activo: true,
      });
      toast.success('El médico ha sido reactivado exitosamente.');
      setReactivarOpen(false);
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiNormalizedError
          ? err.message
          : 'No se pudo reactivar al médico.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${medico.apellido}, ${medico.nombre}`}
        description={`Matrícula ${medico.matricula} · DNI ${medico.dni}`}
        backTo="/medicos"
        backLabel="Volver a médicos"
        actions={
          <>
            <ActiveBadge activo={medico.activo} />
            <RoleGate allow={[ROLES.ADMINISTRADOR]}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
                Editar
              </Button>
              {medico.activo ? (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => setBajaOpen(true)}
                >
                  <UserX className="h-4 w-4" aria-hidden="true" />
                  Dar de baja
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setReactivarOpen(true)}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reactivar
                </Button>
              )}
            </RoleGate>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">
              Datos personales y de contacto
            </CardTitle>
            <CardDescription>
              Información profesional registrada en el centro médico.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <IdCard
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-slate-500">Matrícula</p>
                <p className="font-mono text-sm font-medium text-slate-900 tabular-nums">
                  {medico.matricula}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <IdCard
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-slate-500">DNI</p>
                <p className="text-sm font-medium text-slate-900 tabular-nums">
                  {medico.dni}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-medium text-slate-500">Teléfono</p>
                <p className="text-sm text-slate-900 tabular-nums">
                  {medico.telefono?.trim() || 'No registrado'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">
                  Correo electrónico
                </p>
                <p className="truncate text-sm text-slate-900">
                  {medico.email?.trim() || 'No registrado'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarClock
                className="h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              Auditoría
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">Fecha de alta</p>
              <p className="text-slate-900 tabular-nums">
                {formatDateTime(medico.fechaAlta)}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Última modificación
              </p>
              <p className="text-slate-900 tabular-nums">
                {medico.fechaModificacion
                  ? formatDateTime(medico.fechaModificacion)
                  : 'Sin modificaciones'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <MedicoEspecialidadesCard medico={medico} />

      <RoleGate allow={[ROLES.ADMINISTRADOR]}>
        <MedicoFormDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          medico={medico}
        />

        <ConfirmDialog
          open={bajaOpen}
          onOpenChange={setBajaOpen}
          title="Dar de baja al médico"
          description={`¿Confirmás la baja lógica de ${medico.nombre} ${medico.apellido}? No estará disponible para nuevas citas, pero su historial se mantendrá intacto.`}
          confirmLabel="Dar de baja"
          variant="destructive"
          isLoading={bajaMutation.isPending}
          onConfirm={() => void handleConfirmBaja()}
        />

        <ConfirmDialog
          open={reactivarOpen}
          onOpenChange={setReactivarOpen}
          title="Reactivar médico"
          description={`¿Confirmás reactivar a ${medico.nombre} ${medico.apellido}?`}
          confirmLabel="Reactivar"
          isLoading={toggleEstadoMutation.isPending}
          onConfirm={() => void handleConfirmReactivar()}
        />
      </RoleGate>
    </div>
  );
}
