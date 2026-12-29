import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  FilePlus2,
  FileText,
  Loader2,
  Search,
  UserRound,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ActiveBadge, EmptyState, PageHeader } from '@/components/shared';
import {
  ClinicalAlertsBanner,
  PacienteSearchSelect,
  usePacienteDetailQuery,
  usePacienteInfoQuery,
} from '@/features/pacientes';
import { ApiNormalizedError } from '@/lib/api-error';
import { getHistoriaByIdApi } from '@/features/historias/api/historias-api';
import { HistoriaDetailDrawer } from '@/features/historias/components/HistoriaDetailDrawer';
import { PacienteHistoriaTab } from '@/features/historias/components/PacienteHistoriaTab';
import { RegistrarEvolucionDialog } from '@/features/historias/components/RegistrarEvolucionDialog';
import type { HistoriaDetalleDto } from '@/features/historias/types/historias';

export function HistoriasPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawIdPaciente = searchParams.get('idPaciente');
  const idPaciente =
    rawIdPaciente && Number(rawIdPaciente) > 0
      ? Number(rawIdPaciente)
      : undefined;

  const rawIdMedico = searchParams.get('idMedico');
  const idMedicoParam =
    rawIdMedico && Number(rawIdMedico) > 0 ? Number(rawIdMedico) : undefined;

  const rawIdTurno = searchParams.get('idTurno');
  const idTurnoParam =
    rawIdTurno && Number(rawIdTurno) > 0 ? Number(rawIdTurno) : undefined;

  const [registrarOpen, setRegistrarOpen] = useState(() =>
    Boolean(idPaciente && idTurnoParam),
  );
  const [lookupId, setLookupId] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResult, setLookupResult] = useState<HistoriaDetalleDto | null>(
    null,
  );

  useEffect(() => {
    if (idPaciente && idTurnoParam) {
      setRegistrarOpen(true);
    }
  }, [idPaciente, idTurnoParam]);

  const { data: paciente } = usePacienteDetailQuery(idPaciente ?? 0, {
    enabled: Boolean(idPaciente && idPaciente > 0),
  });
  const { data: pacienteInfo } = usePacienteInfoQuery(idPaciente ?? 0, {
    enabled: Boolean(idPaciente && idPaciente > 0),
  });

  const handlePacienteChange = useCallback(
    (nextId: number | undefined) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (nextId !== undefined) {
            next.set('idPaciente', String(nextId));
          } else {
            next.delete('idPaciente');
          }
          next.delete('idTurno');
          next.delete('idMedico');
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const handleLookupById = async (e: FormEvent) => {
    e.preventDefault();
    const parsedId = Number(lookupId.trim());
    if (!Number.isInteger(parsedId) || parsedId <= 0) {
      toast.error('Ingresá un ID de evolución válido (entero positivo).');
      return;
    }

    setLookupLoading(true);
    try {
      const historia = await getHistoriaByIdApi(parsedId);
      setLookupResult(historia);
    } catch (err: unknown) {
      if (err instanceof ApiNormalizedError && err.status === 404) {
        toast.error(
          `No se encontró ninguna evolución clínica con ID #${parsedId}.`,
        );
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : 'No se pudo consultar la evolución clínica.',
        );
      }
    } finally {
      setLookupLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Historia Clínica"
        description="Consulta cronológica inmutable de evoluciones médicas y registro de nuevas atenciones."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <form
              onSubmit={(e) => void handleLookupById(e)}
              className="flex items-center gap-1.5"
            >
              <Input
                value={lookupId}
                onChange={(e) => setLookupId(e.target.value)}
                placeholder="Buscar ID evolución…"
                aria-label="Buscar evolución clínica por ID"
                className="h-10 w-44 tabular-nums"
                inputMode="numeric"
                disabled={lookupLoading}
              />
              <Button
                type="submit"
                variant="outline"
                disabled={lookupLoading || !lookupId.trim()}
              >
                {lookupLoading ? (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                ) : (
                  <Search aria-hidden="true" />
                )}
                <span className="hidden sm:inline">Ir por ID</span>
              </Button>
            </form>

            <Button type="button" onClick={() => setRegistrarOpen(true)}>
              <FilePlus2 aria-hidden="true" />
              Nueva evolución
            </Button>
          </div>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="w-full max-w-xl space-y-1.5">
            <Label htmlFor="historias-paciente-select" className="text-xs text-slate-600">
              Seleccioná un paciente para consultar su historia clínica
            </Label>
            <PacienteSearchSelect
              id="historias-paciente-select"
              value={idPaciente}
              onValueChange={handlePacienteChange}
              placeholder="Buscar paciente por nombre, apellido o DNI…"
              allowClear
            />
          </div>

          {paciente ? (
            <div className="flex flex-wrap items-center gap-2">
              <ActiveBadge activo={paciente.activo} />
              <Button asChild variant="outline" size="sm">
                <Link to={`/pacientes/${paciente.idPaciente}`}>
                  <UserRound className="h-4 w-4" aria-hidden="true" />
                  Ver ficha completa
                </Link>
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>

      {idPaciente ? (
        <div className="space-y-4">
          <ClinicalAlertsBanner info={pacienteInfo} />
          <PacienteHistoriaTab
            idPaciente={idPaciente}
            pacienteActivo={paciente?.activo ?? true}
            defaultMedicoId={idMedicoParam}
          />
        </div>
      ) : (
        <EmptyState
          icon={FileText}
          title="Seleccioná un paciente"
          description="Buscá un paciente arriba para visualizar su línea de tiempo clínica, o registrá una nueva evolución directamente."
          action={
            <Button
              type="button"
              size="sm"
              onClick={() => setRegistrarOpen(true)}
            >
              <FilePlus2 aria-hidden="true" />
              Registrar nueva evolución
            </Button>
          }
        />
      )}

      <RegistrarEvolucionDialog
        open={registrarOpen}
        onOpenChange={setRegistrarOpen}
        defaultPacienteId={idPaciente}
        defaultMedicoId={idMedicoParam}
        defaultTurnoId={idTurnoParam ?? null}
        onSuccess={(created) => {
          if (created.idPaciente !== idPaciente) {
            handlePacienteChange(created.idPaciente);
          } else if (idTurnoParam) {
            setSearchParams(
              (prev) => {
                const next = new URLSearchParams(prev);
                next.delete('idTurno');
                return next;
              },
              { replace: true },
            );
          }
        }}
      />

      <HistoriaDetailDrawer
        open={Boolean(lookupResult)}
        onOpenChange={(open) => {
          if (!open) {
            setLookupResult(null);
          }
        }}
        historia={lookupResult}
      />
    </div>
  );
}
