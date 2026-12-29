import { useMemo, useState } from 'react';
import { FilePlus2, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pagination, SearchInput } from '@/components/shared';
import { useAuth, useAuthStore } from '@/features/auth';
import { MedicoSelect } from '@/features/medicos';
import { ROLES } from '@/lib/constants';
import { toDayEndIso, toDayStartIso } from '@/lib/date';
import { HistoriaDetailDrawer } from '@/features/historias/components/HistoriaDetailDrawer';
import { HistoriaTimeline } from '@/features/historias/components/HistoriaTimeline';
import { RegistrarEvolucionDialog } from '@/features/historias/components/RegistrarEvolucionDialog';
import { useHistoriaPacienteQuery } from '@/features/historias/hooks/use-historias';
import type {
  HistoriaDetalleDto,
  HistoriaFiltroDto,
} from '@/features/historias/types/historias';

interface PacienteHistoriaTabProps {
  idPaciente: number;
  pacienteActivo?: boolean;
  defaultMedicoId?: number;
}

export function PacienteHistoriaTab({
  idPaciente,
  pacienteActivo = true,
  defaultMedicoId,
}: PacienteHistoriaTabProps) {
  const { role } = useAuth();
  const medicoIdPreferido = useAuthStore((state) => state.medicoIdPreferido);
  const setMedicoIdPreferido = useAuthStore(
    (state) => state.setMedicoIdPreferido,
  );

  const [idMedico, setIdMedico] = useState<number | undefined>(defaultMedicoId);
  const [desdeDate, setDesdeDate] = useState('');
  const [hastaDate, setHastaDate] = useState('');
  const [terminoBusqueda, setTerminoBusqueda] = useState('');
  const [pagina, setPagina] = useState(1);
  const [registrosPorPagina, setRegistrosPorPagina] = useState(15);

  const [registrarOpen, setRegistrarOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<HistoriaDetalleDto | null>(
    null,
  );

  const filtro = useMemo<HistoriaFiltroDto>(
    () => ({
      idMedico,
      desde: desdeDate ? toDayStartIso(desdeDate) : undefined,
      hasta: hastaDate ? toDayEndIso(hastaDate) : undefined,
      terminoBusqueda: terminoBusqueda.trim() || undefined,
      pagina,
      registrosPorPagina,
    }),
    [
      idMedico,
      desdeDate,
      hastaDate,
      terminoBusqueda,
      pagina,
      registrosPorPagina,
    ],
  );

  const { data, isLoading, isFetching, error, refetch } =
    useHistoriaPacienteQuery(idPaciente, filtro);

  const hasFilters = Boolean(
    idMedico !== undefined ||
      desdeDate ||
      hastaDate ||
      terminoBusqueda.trim(),
  );

  const clearFilters = () => {
    setIdMedico(undefined);
    setDesdeDate('');
    setHastaDate('');
    setTerminoBusqueda('');
    setPagina(1);
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">
              Línea de tiempo clínica
            </CardTitle>
            <CardDescription>
              Evoluciones médicas ordenadas cronológicamente de la más reciente
              a la más antigua.
            </CardDescription>
          </div>

          <span
            title={
              !pacienteActivo
                ? 'El paciente debe estar activo para registrar nuevas evoluciones.'
                : undefined
            }
          >
            <Button
              type="button"
              size="sm"
              disabled={!pacienteActivo}
              onClick={() => setRegistrarOpen(true)}
            >
              <FilePlus2 aria-hidden="true" />
              Nueva evolución
            </Button>
          </span>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          <div className="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 md:grid-cols-2 lg:grid-cols-[1fr_220px_150px_150px_auto] lg:items-end">
            <div className="space-y-1.5">
              <Label htmlFor="hist-buscar" className="text-xs text-slate-600">
                Buscar en diagnóstico u observación
              </Label>
              <SearchInput
                value={terminoBusqueda}
                onChange={(val) => {
                  setTerminoBusqueda(val);
                  setPagina(1);
                }}
                placeholder="Ej. faringitis, amoxicilina…"
                ariaLabel="Buscar en historia clínica"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="hist-filtro-medico"
                className="text-xs text-slate-600"
              >
                Médico tratante
              </Label>
              <MedicoSelect
                id="hist-filtro-medico"
                value={idMedico}
                onValueChange={(nextId) => {
                  if (role === ROLES.MEDICO && nextId !== undefined) {
                    setMedicoIdPreferido(nextId);
                  }
                  setIdMedico(nextId);
                  setPagina(1);
                }}
                soloActivos={false}
                allowEmpty
                emptyLabel="Todos los médicos"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hist-desde" className="text-xs text-slate-600">
                Desde
              </Label>
              <Input
                id="hist-desde"
                type="date"
                value={desdeDate}
                className="h-10 tabular-nums"
                onChange={(e) => {
                  setDesdeDate(e.target.value);
                  setPagina(1);
                }}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="hist-hasta" className="text-xs text-slate-600">
                Hasta
              </Label>
              <Input
                id="hist-hasta"
                type="date"
                value={hastaDate}
                className="h-10 tabular-nums"
                onChange={(e) => {
                  setHastaDate(e.target.value);
                  setPagina(1);
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              {hasFilters ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-10"
                  onClick={clearFilters}
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Limpiar
                </Button>
              ) : null}
            </div>
          </div>

          <HistoriaTimeline
            items={data?.items ?? []}
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            onSelectHistoria={setDetailTarget}
            emptyAction={
              hasFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearFilters}
                >
                  Limpiar filtros
                </Button>
              ) : pacienteActivo ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setRegistrarOpen(true)}
                >
                  <FilePlus2 aria-hidden="true" />
                  Registrar primera evolución
                </Button>
              ) : null
            }
          />

          {data && data.totalRegistros > 0 ? (
            <Pagination
              paginaActual={data.paginaActual}
              totalPaginas={data.totalPaginas}
              totalRegistros={data.totalRegistros}
              registrosPorPagina={data.registrosPorPagina}
              pageSizeOptions={[10, 15, 30, 50]}
              onPageChange={setPagina}
              onPageSizeChange={(size) => {
                setRegistrosPorPagina(size);
                setPagina(1);
              }}
              disabled={isFetching}
            />
          ) : null}
        </CardContent>
      </Card>

      <RegistrarEvolucionDialog
        open={registrarOpen}
        onOpenChange={setRegistrarOpen}
        defaultPacienteId={idPaciente}
        lockPaciente
        defaultMedicoId={
          defaultMedicoId ??
          (role === ROLES.MEDICO ? medicoIdPreferido ?? undefined : undefined)
        }
      />

      <HistoriaDetailDrawer
        open={Boolean(detailTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDetailTarget(null);
          }
        }}
        historia={detailTarget}
      />
    </div>
  );
}
