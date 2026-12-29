import { useCallback, useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Eye,
  Pencil,
  Plus,
  RotateCcw,
  UserX,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ActiveBadge,
  ConfirmDialog,
  DataTable,
  PageHeader,
  Pagination,
  SearchInput,
} from '@/components/shared';
import { RoleGate } from '@/features/auth';
import { EspecialidadSelect } from '@/features/catalogos';
import { ApiNormalizedError } from '@/lib/api-error';
import { ROLES } from '@/lib/constants';
import { MedicoFormDialog } from '@/features/medicos/components/MedicoFormDialog';
import {
  useBajaMedicoMutation,
  useMedicosQuery,
  useToggleMedicoEstadoMutation,
} from '@/features/medicos/hooks/use-medicos';
import type {
  MedicoDetalleDto,
  MedicoFiltroDto,
} from '@/features/medicos/types/medicos';

type EstadoFilter = 'todos' | 'activos' | 'inactivos';

export function MedicosListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [createOpen, setCreateOpen] = useState(false);
  const [editingMedico, setEditingMedico] = useState<MedicoDetalleDto | null>(
    null,
  );
  const [bajaTarget, setBajaTarget] = useState<MedicoDetalleDto | null>(null);
  const [reactivarTarget, setReactivarTarget] =
    useState<MedicoDetalleDto | null>(null);

  const busqueda = searchParams.get('busqueda') ?? '';
  const rawEspecialidad = searchParams.get('idEspecialidad');
  const idEspecialidad =
    rawEspecialidad && Number.isInteger(Number(rawEspecialidad))
      ? Number(rawEspecialidad)
      : undefined;
  const rawSoloActivos = searchParams.get('soloActivos');
  const soloActivos =
    rawSoloActivos === 'true'
      ? true
      : rawSoloActivos === 'false'
        ? false
        : undefined;
  const estadoFilter: EstadoFilter =
    soloActivos === true
      ? 'activos'
      : soloActivos === false
        ? 'inactivos'
        : 'todos';
  const pagina = Math.max(1, Number(searchParams.get('pagina')) || 1);
  const registrosPorPagina = Math.max(
    1,
    Number(searchParams.get('registrosPorPagina')) || 10,
  );

  const updateParams = useCallback(
    (updates: Record<string, string | undefined>, resetPage = true) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(updates)) {
            if (value === undefined || value === '') {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          }
          if (resetPage) {
            next.set('pagina', '1');
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const filtro = useMemo<MedicoFiltroDto>(
    () => ({
      busqueda: busqueda || undefined,
      idEspecialidad,
      soloActivos,
      pagina,
      registrosPorPagina,
    }),
    [busqueda, idEspecialidad, soloActivos, pagina, registrosPorPagina],
  );

  const { data, isLoading, isFetching, error, refetch } =
    useMedicosQuery(filtro);
  const bajaMutation = useBajaMedicoMutation();
  const toggleEstadoMutation = useToggleMedicoEstadoMutation();

  const handleConfirmBaja = async () => {
    if (!bajaTarget) {
      return;
    }

    try {
      await bajaMutation.mutateAsync(bajaTarget.idMedico);
      toast.success(
        `Baja lógica realizada. ${bajaTarget.nombre} ${bajaTarget.apellido} ya no estará disponible para nuevas citas.`,
      );
      setBajaTarget(null);
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiNormalizedError
          ? err.message
          : 'No se pudo dar de baja al médico.',
      );
    }
  };

  const handleConfirmReactivar = async () => {
    if (!reactivarTarget) {
      return;
    }

    try {
      await toggleEstadoMutation.mutateAsync({
        id: reactivarTarget.idMedico,
        activo: true,
      });
      toast.success(
        `${reactivarTarget.nombre} ${reactivarTarget.apellido} fue reactivado exitosamente.`,
      );
      setReactivarTarget(null);
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiNormalizedError
          ? err.message
          : 'No se pudo reactivar al médico.',
      );
    }
  };

  const columns = useMemo<ColumnDef<MedicoDetalleDto>[]>(
    () => [
      {
        accessorKey: 'apellido',
        header: 'Médico',
        cell: ({ row }) => {
          const m = row.original;
          return (
            <div className="min-w-0">
              <Link
                to={`/medicos/${m.idMedico}`}
                className="font-medium text-slate-900 hover:text-sky-600 hover:underline"
              >
                {m.apellido}, {m.nombre}
              </Link>
              {m.email ? (
                <p className="truncate text-xs text-slate-500">{m.email}</p>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: 'matricula',
        header: 'Matrícula',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-700 tabular-nums">
            {row.original.matricula}
          </span>
        ),
      },
      {
        accessorKey: 'dni',
        header: 'DNI',
        cell: ({ row }) => (
          <span className="text-slate-700 tabular-nums">{row.original.dni}</span>
        ),
      },
      {
        id: 'especialidades',
        header: 'Especialidades',
        cell: ({ row }) => {
          const list = row.original.especialidades;
          const visible = list.slice(0, 2);
          const remaining = list.length - visible.length;

          return (
            <div className="flex flex-wrap items-center gap-1.5">
              {visible.map((esp) => (
                <Badge key={esp.idEspecialidad} variant="default">
                  {esp.nombre}
                </Badge>
              ))}
              {remaining > 0 ? (
                <Badge variant="secondary" title={list.map((e) => e.nombre).join(', ')}>
                  +{remaining}
                </Badge>
              ) : null}
            </div>
          );
        },
      },
      {
        accessorKey: 'activo',
        header: 'Estado',
        cell: ({ row }) => <ActiveBadge activo={row.original.activo} />,
      },
      {
        id: 'acciones',
        header: () => <span className="sr-only">Acciones</span>,
        cell: ({ row }) => {
          const m = row.original;
          return (
            <div className="flex items-center justify-end gap-1">
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-slate-500 hover:text-sky-600"
                title="Ver perfil"
              >
                <Link
                  to={`/medicos/${m.idMedico}`}
                  aria-label={`Ver perfil de ${m.nombre} ${m.apellido}`}
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>

              <RoleGate allow={[ROLES.ADMINISTRADOR]}>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-500 hover:text-slate-900"
                  title="Editar"
                  aria-label={`Editar a ${m.nombre} ${m.apellido}`}
                  onClick={() => setEditingMedico(m)}
                >
                  <Pencil className="h-4 w-4" aria-hidden="true" />
                </Button>

                {m.activo ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    title="Dar de baja"
                    aria-label={`Dar de baja a ${m.nombre} ${m.apellido}`}
                    onClick={() => setBajaTarget(m)}
                  >
                    <UserX className="h-4 w-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                    title="Reactivar"
                    aria-label={`Reactivar a ${m.nombre} ${m.apellido}`}
                    onClick={() => setReactivarTarget(m)}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  </Button>
                )}
              </RoleGate>
            </div>
          );
        },
      },
    ],
    [],
  );

  const hasFilters = Boolean(
    busqueda || idEspecialidad !== undefined || soloActivos !== undefined,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Médicos"
        description="Directorio del plantel profesional del centro médico y sus especialidades asignadas."
        actions={
          <RoleGate allow={[ROLES.ADMINISTRADOR]}>
            <Button type="button" onClick={() => setCreateOpen(true)}>
              <Plus aria-hidden="true" />
              Nuevo médico
            </Button>
          </RoleGate>
        }
      />

      <Card>
        <CardContent className="grid gap-3 p-4 md:grid-cols-[1fr_240px_180px_auto] md:items-center">
          <SearchInput
            value={busqueda}
            onChange={(value) => updateParams({ busqueda: value || undefined })}
            placeholder="Buscar por nombre, apellido, matrícula o DNI…"
            ariaLabel="Buscar médicos"
          />

          <EspecialidadSelect
            value={idEspecialidad}
            onValueChange={(value) =>
              updateParams({
                idEspecialidad: value !== undefined ? String(value) : undefined,
              })
            }
            soloActivas={false}
            allowEmpty
            emptyLabel="Todas las especialidades"
          />

          <Select
            value={estadoFilter}
            onValueChange={(val: EstadoFilter) => {
              const mapped =
                val === 'activos'
                  ? 'true'
                  : val === 'inactivos'
                    ? 'false'
                    : undefined;
              updateParams({ soloActivos: mapped });
            }}
          >
            <SelectTrigger aria-label="Filtrar por estado">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos los estados</SelectItem>
              <SelectItem value="activos">Solo activos</SelectItem>
              <SelectItem value="inactivos">Solo inactivos</SelectItem>
            </SelectContent>
          </Select>

          {hasFilters ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                updateParams({
                  busqueda: undefined,
                  idEspecialidad: undefined,
                  soloActivos: undefined,
                })
              }
            >
              Limpiar
            </Button>
          ) : null}
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={data?.items ?? []}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        emptyTitle="No se encontraron médicos"
        emptyDescription={
          hasFilters
            ? 'No hay profesionales que coincidan con los filtros aplicados.'
            : 'Todavía no hay médicos registrados en el sistema.'
        }
        emptyAction={
          hasFilters ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                updateParams({
                  busqueda: undefined,
                  idEspecialidad: undefined,
                  soloActivos: undefined,
                })
              }
            >
              Limpiar filtros
            </Button>
          ) : (
            <RoleGate allow={[ROLES.ADMINISTRADOR]}>
              <Button
                type="button"
                size="sm"
                onClick={() => setCreateOpen(true)}
              >
                <Plus aria-hidden="true" />
                Nuevo médico
              </Button>
            </RoleGate>
          )
        }
      />

      {data && data.totalRegistros > 0 ? (
        <Pagination
          paginaActual={data.paginaActual}
          totalPaginas={data.totalPaginas}
          totalRegistros={data.totalRegistros}
          registrosPorPagina={data.registrosPorPagina}
          onPageChange={(nextPage) =>
            updateParams({ pagina: String(nextPage) }, false)
          }
          onPageSizeChange={(size) =>
            updateParams({ registrosPorPagina: String(size) }, true)
          }
          disabled={isFetching}
        />
      ) : null}

      <RoleGate allow={[ROLES.ADMINISTRADOR]}>
        <MedicoFormDialog open={createOpen} onOpenChange={setCreateOpen} />

        <MedicoFormDialog
          open={Boolean(editingMedico)}
          onOpenChange={(open) => {
            if (!open) {
              setEditingMedico(null);
            }
          }}
          medico={editingMedico}
        />

        <ConfirmDialog
          open={Boolean(bajaTarget)}
          onOpenChange={(open) => {
            if (!open) {
              setBajaTarget(null);
            }
          }}
          title="Dar de baja al médico"
          description={
            bajaTarget
              ? `¿Confirmás la baja lógica de ${bajaTarget.nombre} ${bajaTarget.apellido}? No estará disponible para nuevas citas, pero su historial clínico y turnos existentes se conservarán intactos.`
              : ''
          }
          confirmLabel="Dar de baja"
          variant="destructive"
          isLoading={bajaMutation.isPending}
          onConfirm={() => void handleConfirmBaja()}
        />

        <ConfirmDialog
          open={Boolean(reactivarTarget)}
          onOpenChange={(open) => {
            if (!open) {
              setReactivarTarget(null);
            }
          }}
          title="Reactivar médico"
          description={
            reactivarTarget
              ? `¿Confirmás reactivar a ${reactivarTarget.nombre} ${reactivarTarget.apellido} para que vuelva a estar disponible en la agenda?`
              : ''
          }
          confirmLabel="Reactivar"
          isLoading={toggleEstadoMutation.isPending}
          onConfirm={() => void handleConfirmReactivar()}
        />
      </RoleGate>
    </div>
  );
}
