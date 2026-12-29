import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Info, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  ActiveBadge,
  DataTable,
  PageHeader,
  SearchInput,
} from '@/components/shared';
import { CrearEspecialidadDialog } from '@/features/catalogos/components/CrearEspecialidadDialog';
import { useEspecialidadesQuery } from '@/features/catalogos/hooks/use-catalogos';
import type { EspecialidadDto } from '@/features/catalogos/types/catalogos';

export function EspecialidadesPage() {
  const [soloActivas, setSoloActivas] = useState(true);
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);

  const {
    data: especialidades = [],
    isLoading,
    error,
    refetch,
  } = useEspecialidadesQuery(soloActivas);

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return especialidades;
    }

    return especialidades.filter((esp) => {
      const nombreMatch = esp.nombre.toLowerCase().includes(query);
      const descMatch = esp.descripcion?.toLowerCase().includes(query) ?? false;
      return nombreMatch || descMatch;
    });
  }, [especialidades, search]);

  const columns = useMemo<ColumnDef<EspecialidadDto>[]>(
    () => [
      {
        accessorKey: 'idEspecialidad',
        header: 'ID',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            #{row.original.idEspecialidad}
          </span>
        ),
      },
      {
        accessorKey: 'nombre',
        header: 'Nombre',
        cell: ({ row }) => (
          <span className="font-medium text-slate-900">
            {row.original.nombre}
          </span>
        ),
      },
      {
        accessorKey: 'descripcion',
        header: 'Descripción',
        cell: ({ row }) => {
          const desc = row.original.descripcion?.trim();
          return desc ? (
            <span className="text-slate-600">{desc}</span>
          ) : (
            <span className="italic text-slate-400">Sin descripción</span>
          );
        },
      },
      {
        accessorKey: 'activo',
        header: 'Estado',
        cell: ({ row }) => <ActiveBadge activo={row.original.activo} />,
      },
    ],
    [],
  );

  const hasSearchFilter = search.trim().length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Especialidades Médicas"
        description="Consultá el catálogo maestro de especialidades y registrá nuevas especialidades para el centro médico."
        actions={
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <Plus aria-hidden="true" />
            Nueva especialidad
          </Button>
        }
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
          La API actual expone únicamente consulta de catálogos y alta de nuevas
          especialidades. La edición o desactivación de especialidades, así como
          el ABM de países, conceptos y estados, aún no están disponibles en el
          backend.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="w-full sm:max-w-sm">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Buscar por nombre o descripción…"
              ariaLabel="Buscar especialidades"
            />
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <div className="flex items-center gap-2.5">
              <Switch
                id="solo-activas-switch"
                checked={soloActivas}
                onCheckedChange={setSoloActivas}
              />
              <Label
                htmlFor="solo-activas-switch"
                className="cursor-pointer whitespace-nowrap text-sm text-slate-700"
              >
                Solo activas
              </Label>
            </div>

            <span className="whitespace-nowrap text-xs font-medium text-slate-500 tabular-nums">
              {filteredData.length}{' '}
              {filteredData.length === 1 ? 'especialidad' : 'especialidades'}
            </span>
          </div>
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filteredData}
        isLoading={isLoading}
        error={error}
        onRetry={() => void refetch()}
        emptyTitle={
          hasSearchFilter
            ? 'Sin coincidencias'
            : 'No hay especialidades registradas'
        }
        emptyDescription={
          hasSearchFilter
            ? `No se encontraron especialidades que coincidan con "${search.trim()}".`
            : 'Registrá la primera especialidad médica para comenzar.'
        }
        emptyAction={
          hasSearchFilter ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setSearch('')}
            >
              Limpiar búsqueda
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              <Plus aria-hidden="true" />
              Nueva especialidad
            </Button>
          )
        }
      />

      <CrearEspecialidadDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
