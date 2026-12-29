import {
  CalendarClock,
  CalendarDays,
  IdCard,
  Lock,
  Stethoscope,
  User,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { formatDateTime } from '@/lib/date';
import { useHistoriaDetailQuery } from '@/features/historias/hooks/use-historias';
import type { HistoriaDetalleDto } from '@/features/historias/types/historias';

interface HistoriaDetailDrawerProps {
  historia: HistoriaDetalleDto | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function HistoriaDetailDrawer({
  historia,
  open,
  onOpenChange,
}: HistoriaDetailDrawerProps) {
  const historiaId = historia?.idHistoria ?? 0;
  const { data: freshHistoria } = useHistoriaDetailQuery(historiaId, {
    enabled: open && historiaId > 0,
  });

  const current = freshHistoria ?? historia;
  if (!current) {
    return null;
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-5 overflow-y-auto sm:max-w-lg"
      >
        <SheetHeader className="pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <SheetTitle className="tabular-nums">
              Evolución #{current.idHistoria}
            </SheetTitle>
            <Badge
              variant="outline"
              className="gap-1 border-slate-300 bg-slate-100 text-slate-700"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              Documento clínico inmutable
            </Badge>
          </div>
          <SheetDescription className="tabular-nums">
            Asentada el {formatDateTime(current.fechaHistoria)}
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-4">
          <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                  <User className="h-3.5 w-3.5" aria-hidden="true" />
                  Paciente
                </p>
                <p className="font-semibold text-slate-900">
                  {current.pacienteNombreCompleto}
                </p>
                <p className="inline-flex items-center gap-1 text-xs text-slate-600 tabular-nums">
                  <IdCard
                    className="h-3.5 w-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  DNI {current.pacienteDni}
                </p>
              </div>

              <Button asChild variant="outline" size="sm">
                <Link
                  to={`/pacientes/${current.idPaciente}`}
                  onClick={() => onOpenChange(false)}
                >
                  Ver ficha
                </Link>
              </Button>
            </div>
          </section>

          <section className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                <Stethoscope className="h-3.5 w-3.5" aria-hidden="true" />
                Médico tratante
              </p>
              <p className="text-sm font-semibold text-slate-900">
                {current.medicoNombreCompleto}
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                Matrícula {current.medicoMatricula}
              </p>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                Turno vinculado
              </p>
              {current.idTurno ? (
                <Badge
                  variant="outline"
                  className="border-sky-200 bg-sky-50 text-sky-700 tabular-nums"
                >
                  Turno #{current.idTurno}
                </Badge>
              ) : (
                <p className="text-xs text-slate-500">Sin turno asociado</p>
              )}
            </div>
          </section>

          <section className="space-y-1.5 rounded-xl border border-sky-200 bg-sky-50/50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-sky-900">
              Diagnóstico
            </p>
            <p className="whitespace-pre-wrap break-words text-sm font-medium text-slate-900">
              {current.diagnostico?.trim() || 'Sin diagnóstico consignado.'}
            </p>
          </section>

          <section className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Observación y evolución clínica
            </p>
            <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-800">
              {current.observacion}
            </p>
          </section>

          <Separator />

          <section className="flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Fecha de registro (auditoría)
            </span>
            <span className="font-medium text-slate-700 tabular-nums">
              {formatDateTime(current.fechaAlta)}
            </span>
          </section>

          <div className="flex items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-3 text-xs text-slate-600">
            <Lock
              className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
              aria-hidden="true"
            />
            <p>
              <strong>Documento clínico inmutable:</strong> por normativa legal
              y trazabilidad médica, las evoluciones asentadas no pueden
              modificarse ni eliminarse.
            </p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
