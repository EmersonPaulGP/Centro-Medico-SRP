import { useMemo, useState } from 'react';
import {
  CalendarClock,
  CalendarDays,
  CreditCard,
  FileText,
  Globe,
  IdCard,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RotateCcw,
  UserX,
} from 'lucide-react';
import { useParams, useSearchParams } from 'react-router-dom';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ActiveBadge,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageHeader,
} from '@/components/shared';
import { RoleGate, useAuth } from '@/features/auth';
import { ApiNormalizedError } from '@/lib/api-error';
import { ROLES } from '@/lib/constants';
import { formatDateOnly, formatDateTime } from '@/lib/date';
import { ClinicalAlertsBanner } from '@/features/pacientes/components/ClinicalAlertsBanner';
import { PacienteFormDialog } from '@/features/pacientes/components/PacienteFormDialog';
import { PacienteInfoForm } from '@/features/pacientes/components/PacienteInfoForm';
import {
  useBajaPacienteMutation,
  usePacienteDetailQuery,
  usePacienteInfoQuery,
  useTogglePacienteEstadoMutation,
} from '@/features/pacientes/hooks/use-pacientes';

type PacienteTab = 'datos' | 'antecedentes' | 'turnos' | 'historia' | 'pagos';

export function PacienteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hasRole } = useAuth();

  const pacienteId = Number(id);
  const [editOpen, setEditOpen] = useState(false);
  const [bajaOpen, setBajaOpen] = useState(false);
  const [reactivarOpen, setReactivarOpen] = useState(false);

  const canViewHistoria = hasRole(ROLES.ADMINISTRADOR, ROLES.MEDICO);
  const canViewPagos = hasRole(ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA);

  const allowedTabs = useMemo<readonly PacienteTab[]>(() => {
    const base: PacienteTab[] = ['datos', 'antecedentes', 'turnos'];
    if (canViewHistoria) {
      base.push('historia');
    }
    if (canViewPagos) {
      base.push('pagos');
    }
    return base;
  }, [canViewHistoria, canViewPagos]);

  const rawTab = searchParams.get('tab') as PacienteTab | null;
  const activeTab: PacienteTab =
    rawTab && allowedTabs.includes(rawTab) ? rawTab : 'datos';

  const handleTabChange = (nextTab: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', nextTab);
        return next;
      },
      { replace: true },
    );
  };

  const {
    data: paciente,
    isLoading,
    error,
    refetch,
  } = usePacienteDetailQuery(pacienteId);
  const { data: pacienteInfo } = usePacienteInfoQuery(pacienteId);
  const bajaMutation = useBajaPacienteMutation();
  const toggleEstadoMutation = useTogglePacienteEstadoMutation();

  if (!Number.isInteger(pacienteId) || pacienteId <= 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Ficha del paciente" backTo="/pacientes" />
        <ErrorState
          title="Identificador inválido"
          message="El identificador de paciente indicado en la URL no es válido."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-80" />
        <Skeleton className="h-20 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !paciente) {
    return (
      <div className="space-y-6">
        <PageHeader title="Ficha del paciente" backTo="/pacientes" />
        <ErrorState
          title={
            error instanceof ApiNormalizedError && error.status === 404
              ? 'Paciente no encontrado'
              : 'No se pudo cargar la ficha del paciente'
          }
          message={
            error instanceof Error
              ? error.message
              : 'Verificá que el paciente exista e intentá nuevamente.'
          }
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const handleConfirmBaja = async () => {
    try {
      await bajaMutation.mutateAsync(paciente.idPaciente);
      toast.success(
        'Baja lógica realizada. El paciente ya no estará disponible para nuevas consultas.',
      );
      setBajaOpen(false);
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiNormalizedError
          ? err.message
          : 'No se pudo dar de baja al paciente.',
      );
    }
  };

  const handleConfirmReactivar = async () => {
    try {
      await toggleEstadoMutation.mutateAsync({
        id: paciente.idPaciente,
        activo: true,
      });
      toast.success('El paciente ha sido reactivado exitosamente.');
      setReactivarOpen(false);
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiNormalizedError
          ? err.message
          : 'No se pudo reactivar al paciente.',
      );
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${paciente.apellido}, ${paciente.nombre}`}
        description={`DNI ${paciente.dni} · ${paciente.edad} años · ${paciente.paisNombre}`}
        backTo="/pacientes"
        backLabel="Volver a pacientes"
        actions={
          <>
            <ActiveBadge activo={paciente.activo} />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditOpen(true)}
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Editar
            </Button>
            {paciente.activo ? (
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
          </>
        }
      />

      <ClinicalAlertsBanner info={pacienteInfo} />

      <Tabs value={activeTab} onValueChange={handleTabChange}>
        <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1">
          <TabsTrigger value="datos">Datos Personales</TabsTrigger>
          <TabsTrigger value="antecedentes">Antecedentes Clínicos</TabsTrigger>
          <TabsTrigger value="turnos">Turnos</TabsTrigger>
          <RoleGate allow={[ROLES.ADMINISTRADOR, ROLES.MEDICO]}>
            <TabsTrigger value="historia">Historia Clínica</TabsTrigger>
          </RoleGate>
          <RoleGate allow={[ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA]}>
            <TabsTrigger value="pagos">Pagos</TabsTrigger>
          </RoleGate>
        </TabsList>

        <TabsContent value="datos" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-base">
                  Información personal y de contacto
                </CardTitle>
                <CardDescription>
                  Datos administrativos registrados en el sistema.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <IdCard
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500">DNI</p>
                    <p className="text-sm font-medium text-slate-900 tabular-nums">
                      {paciente.dni}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <CalendarClock
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Fecha de nacimiento
                    </p>
                    <p className="text-sm text-slate-900 tabular-nums">
                      {formatDateOnly(paciente.fNacimiento)} ({paciente.edad}{' '}
                      años)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Globe
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500">País</p>
                    <p className="text-sm text-slate-900">
                      {paciente.paisNombre} ({paciente.idPais})
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Teléfono
                    </p>
                    <p className="text-sm text-slate-900 tabular-nums">
                      {paciente.telefono?.trim() || 'No registrado'}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:col-span-2">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Domicilio
                    </p>
                    <p className="text-sm text-slate-900">
                      {paciente.domicilio}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:col-span-2">
                  <Mail
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500">
                      Correo electrónico
                    </p>
                    <p className="truncate text-sm text-slate-900">
                      {paciente.email}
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
                  <p className="text-xs font-medium text-slate-500">
                    Fecha de alta
                  </p>
                  <p className="text-slate-900 tabular-nums">
                    {formatDateTime(paciente.fechaAlta)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-slate-500">
                    Última modificación
                  </p>
                  <p className="text-slate-900 tabular-nums">
                    {paciente.fechaModificacion
                      ? formatDateTime(paciente.fechaModificacion)
                      : 'Sin modificaciones'}
                  </p>
                </div>
                {paciente.observacion?.trim() ? (
                  <div className="border-t border-slate-100 pt-3">
                    <p className="text-xs font-medium text-slate-500">
                      Observaciones
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-slate-700">
                      {paciente.observacion}
                    </p>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="antecedentes">
          <PacienteInfoForm idPaciente={paciente.idPaciente} />
        </TabsContent>

        <TabsContent value="turnos">
          <EmptyState
            icon={CalendarDays}
            title="Turnos del paciente"
            description="El historial y agendamiento de turnos desde la ficha se integrará en la Feature 007."
          />
        </TabsContent>

        <RoleGate allow={[ROLES.ADMINISTRADOR, ROLES.MEDICO]}>
          <TabsContent value="historia">
            <EmptyState
              icon={FileText}
              title="Historia clínica"
              description="La línea de tiempo y registro de evoluciones médicas se integrará en la Feature 008."
            />
          </TabsContent>
        </RoleGate>

        <RoleGate allow={[ROLES.ADMINISTRADOR, ROLES.RECEPCIONISTA]}>
          <TabsContent value="pagos">
            <EmptyState
              icon={CreditCard}
              title="Pagos del paciente"
              description="El listado de cobros y comprobantes asociados se integrará en la Feature 009."
            />
          </TabsContent>
        </RoleGate>
      </Tabs>

      <PacienteFormDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        paciente={paciente}
      />

      <ConfirmDialog
        open={bajaOpen}
        onOpenChange={setBajaOpen}
        title="Dar de baja al paciente"
        description={`¿Confirmás la baja lógica de ${paciente.nombre} ${paciente.apellido}? Su historial clínico se mantendrá intacto.`}
        confirmLabel="Dar de baja"
        variant="destructive"
        isLoading={bajaMutation.isPending}
        onConfirm={() => void handleConfirmBaja()}
      />

      <ConfirmDialog
        open={reactivarOpen}
        onOpenChange={setReactivarOpen}
        title="Reactivar paciente"
        description={`¿Confirmás reactivar a ${paciente.nombre} ${paciente.apellido}?`}
        confirmLabel="Reactivar"
        isLoading={toggleEstadoMutation.isPending}
        onConfirm={() => void handleConfirmReactivar()}
      />
    </div>
  );
}
