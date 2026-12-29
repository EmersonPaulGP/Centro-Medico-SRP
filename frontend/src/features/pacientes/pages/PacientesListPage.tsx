import { useCallback, useMemo, useState, type FormEvent } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import {
  Eye,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  UserX,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { PaisSelect } from '@/features/catalogos';
import { ApiNormalizedError } from '@/lib/api-error';
import { formatDateOnly } from '@/lib/date';
import { PacienteFormDialog } from '@/features/pacientes/components/PacienteFormDialog';
import {
  useBajaPacienteMutation,
  useBuscarPacientePorDniMutation,
  usePacientesQuery,
  useTogglePacienteEstadoMutation,
} from '@/features/pacientes/hooks/use-pacientes';
import type {
  PacienteDto,
  PacienteFiltroDto,
} from '@/features/pacientes/types/pacientes';

type EstadoFilter = 'todos' | 'activos' | 'inactivos';

export function PacientesListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [dniSearch, setDniSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editingPaciente, setEditingPaciente] = useState<PacienteDto | null>(
    null,
  );
  const [bajaTarget, setBajaTarget] = useState<PacienteDto | null>(null);
  const [reactivarTarget, setReactivarTarget] = useState<PacienteDto | null>(
    null,
  );

  const busqueda = searchParams.get('busqueda') ?? '';
  const idPais = searchParams.get('idPais') ?? undefined;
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

  const filtro = useMemo<PacienteFiltroDto>(
    () => ({
      busqueda: busqueda || undefined,
      idPais,
      soloActivos,
      pagina,
      registrosPorPagina,
    }),
    [busqueda, idPais, soloActivos, pagina, registrosPorPagina],
  );

  const { data, isLoading, isFetching, error, refetch } =
    usePacientesQuery(filtro);
  const dniMutation = useBuscarPacientePorDniMutation();
  const bajaMutation = useBajaPacienteMutation();
  const toggleEstadoMutation = useTogglePacienteEstadoMutation();

  const handleDniSearch = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = dniSearch.trim();
    if (!cleaned) {
      return;
    }

    try {
      const paciente = await dniMutation.mutateAsync(cleaned);
      navigate(`/pacientes/${paciente.idPaciente}`);
    } catch (err: unknown) {
      if (err instanceof ApiNormalizedError && err.status === 404) {
        toast.error(`No se encontró ningún paciente con DNI "${cleaned}".`);
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : 'No se pudo buscar el paciente por DNI.',
        );
      }
    }
  };

  const handleConfirmBaja = async () => {
    if (!bajaTarget) {
      return;
    }

    try {
      await bajaMutation.mutateAsync(bajaTarget.idPaciente);
      toast.success(
        `Baja lógica realizada. ${bajaTarget.nombre} ${bajaTarget.apellido} ya no estará disponible para nuevas consultas.`,
      );
      setBajaTarget(null);
    } catch (err: unknown) {
      toast.error(
        err instanceof ApiNormalizedError
          ? err.message
          : 'No se pudo dar de baja al paciente.',
      );
    }
  };

  const handleConfirmReactivar = async () => {
    if (!reactivarTarget) {
      return;
    }

    try {
      await toggleEstadoMutation.mutateAsync({
        id: reactivarTarget.idPaciente,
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
          : 'No se pudo reactivar al paciente.',
      );
    }
  };

  const columns = useMemo<ColumnDef<PacienteDto>[]>(
    () => [
      {
        accessorKey: 'apellido',
        header: 'Paciente',
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="min-w-0">
              <Link
                to={`/pacientes/${p.idPaciente}`}
                onClick={(e) => e.stopPropagation()}
                className="font-medium text-slate-900 hover:text-sky-600 hover:underline"
              >
                {p.apellido}, {p.nombre}
              </Link>
              <p className="truncate text-xs text-slate-500">{p.email}</p>
            </div>
          );
        },
      },
      {
        accessorKey: 'dni',
        header: 'DNI',
        cell: ({ row }) => (
          <span className="font-medium text-slate-800 tabular-nums">
            {row.original.dni}
          </span>
        ),
      },
      {
        id: 'edad',
        header: 'Edad / Nac.',
        cell: ({ row }) => (
          <div className="tabular-nums">
            <p className="text-sm text-slate-900">{row.original.edad} años</p>
            <p className="text-xs text-slate-500">
              {formatDateOnly(row.original.fNacimiento)}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'paisNombre',
        header: 'País',
        cell: ({ row }) => (
          <span className="text-slate-700">{row.original.paisNombre}</span>
        ),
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
          const p = row.original;
          return (
            <div
              className="flex items-center justify-end gap-1"
              onClick={(e) => e.stopPropagation()}
            >
              <Button
                asChild
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-slate-500 hover:text-sky-600"
                title="Ver ficha"
              >
                <Link
                  to={`/pacientes/${p.idPaciente}`}
                  aria-label={`Ver ficha de ${p.nombre} ${p.apellido}`}
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-slate-500 hover:text-slate-900"
                title="Editar"
                aria-label={`Editar a ${p.nombre} ${p.apellido}`}
                onClick={() => setEditingPaciente(p)}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>

              {p.activo ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  title="Dar de baja"
                  aria-label={`Dar de baja a ${p.nombre} ${p.apellido}`}
                  onClick={() => setBajaTarget(p)}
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
                  aria-label={`Reactivar a ${p.nombre} ${p.apellido}`}
                  onClick={() => setReactivarTarget(p)}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </div>
          );
        },
      },
    ],
    [],
  );

  const hasFilters = Boolean(
    busqueda || idPais !== undefined || soloActivos !== undefined,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pacientes"
        description="Directorio de pacientes, búsqueda instantánea por DNI y acceso a antecedentes clínicos."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <form
              onSubmit={(e) => void handleDniSearch(e)}
              className="flex items-center gap-1.5"
            >
              <Input
                value={dniSearch}
                onChange={(e) => setDniSearch(e.target.value)}
                placeholder="Ir por DNI exacto…"
                aria-label="Buscar paciente por DNI exacto"
                className="h-10 w-44 tabular-nums"
                disabled={dniMutation.isPending}
              />
              <Button
                type="submit"
                variant="outline"
                disabled={dniMutation.isPending || !dniSearch.trim()}
              >
                {dniMutation.isPending ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Search aria-hidden="true" />
                )}
                <span className="hidden sm:inline">Buscar DNI</span>
              </Button>
            </form>

            <Button type="button" onClick={() => setCreateOpen(true)}>
              <Plus aria-hidden="true" />
              Nuevo paciente
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="grid gap-3 p-4 md:grid-cols-[1fr_220px_180px_auto] md:items-center">
          <SearchInput
            value={busqueda}
            onChange={(value) => updateParams({ busqueda: value || undefined })}
            placeholder="Buscar por nombre, apellido o DNI…"
            ariaLabel="Buscar pacientes"
          />

          <PaisSelect
            value={idPais}
            onValueChange={(value) => updateParams({ idPais: value })}
            allowEmpty
            emptyLabel="Todos los países"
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
                  idPais: undefined,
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
        onRowClick={(paciente) => navigate(`/pacientes/${paciente.idPaciente}`)}
        emptyTitle="No se encontraron pacientes"
        emptyDescription={
          hasFilters
            ? 'No hay pacientes que coincidan con los filtros aplicados.'
            : 'Todavía no hay pacientes registrados en el sistema.'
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
                  idPais: undefined,
                  soloActivos: undefined,
                })
              }
            >
              Limpiar filtros
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              <Plus aria-hidden="true" />
              Nuevo paciente
            </Button>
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

      <PacienteFormDialog open={createOpen} onOpenChange={setCreateOpen} />

      <PacienteFormDialog
        open={Boolean(editingPaciente)}
        onOpenChange={(open) => {
          if (!open) {
            setEditingPaciente(null);
          }
        }}
        paciente={editingPaciente}
      />

      <ConfirmDialog
        open={Boolean(bajaTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setBajaTarget(null);
          }
        }}
        title="Dar de baja al paciente"
        description={
          bajaTarget
            ? `¿Confirmás la baja lógica de ${bajaTarget.nombre} ${bajaTarget.apellido}? Su historial clínico y turnos existentes se mantendrán intactos.`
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
        title="Reactivar paciente"
        description={
          reactivarTarget
            ? `¿Confirmás reactivar a ${reactivarTarget.nombre} ${reactivarTarget.apellido}?`
            : ''
        }
        confirmLabel="Reactivar"
        isLoading={toggleEstadoMutation.isPending}
        onConfirm={() => void handleConfirmReactivar()}
      />
    </div>
  );
}
