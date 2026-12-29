import type { ReactNode } from 'react';
import {
  CalendarClock,
  CalendarDays,
  Eye,
  FileText,
  Lock,
  Stethoscope,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  CardGridSkeleton,
  EmptyState,
  ErrorState,
} from '@/components/shared';
import { formatDateTime } from '@/lib/date';
import type { HistoriaDetalleDto } from '@/features/historias/types/historias';

interface HistoriaTimelineProps {
  items: HistoriaDetalleDto[];
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onSelectHistoria: (historia: HistoriaDetalleDto) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

export function HistoriaTimeline({
  items,
  isLoading = false,
  error = null,
  onRetry,
  onSelectHistoria,
  emptyTitle = 'Sin evoluciones clínicas registradas',
  emptyDescription = 'Este paciente aún no registra notas de evolución médica con los filtros actuales.',
  emptyAction,
}: HistoriaTimelineProps) {
  if (isLoading) {
    return <CardGridSkeleton count={4} />;
  }

  if (error) {
    return (
      <ErrorState
        message={
          error.message || 'No se pudo cargar la historia clínica del paciente.'
        }
        onRetry={onRetry}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  return (
    <div className="relative space-y-4 pl-6 before:absolute before:bottom-3 before:left-2.5 before:top-3 before:w-px before:bg-slate-200">
      {items.map((item) => (
        <article key={item.idHistoria} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[19px] top-5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-sky-600 bg-white"
          />

          <Card
            onClick={() => onSelectHistoria(item)}
            className="cursor-pointer transition-colors hover:border-sky-300 hover:bg-sky-50/15"
          >
            <CardContent className="space-y-3 p-4">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900 tabular-nums">
                      <CalendarClock
                        className="h-4 w-4 text-sky-600"
                        aria-hidden="true"
                      />
                      {formatDateTime(item.fechaHistoria)}
                    </span>
                    <Badge variant="outline" className="tabular-nums">
                      Evolución #{item.idHistoria}
                    </Badge>
                    {item.idTurno ? (
                      <Badge
                        variant="outline"
                        className="gap-1 border-sky-200 bg-sky-50 text-sky-700 tabular-nums"
                      >
                        <CalendarDays className="h-3 w-3" aria-hidden="true" />
                        Turno #{item.idTurno}
                      </Badge>
                    ) : null}
                    <Badge
                      variant="secondary"
                      className="gap-1 text-[11px] font-medium text-slate-600"
                    >
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      Inmutable
                    </Badge>
                  </div>

                  <p className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Stethoscope
                      className="h-3.5 w-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>
                      {item.medicoNombreCompleto} ·{' '}
                      <span className="tabular-nums">
                        Mat. {item.medicoMatricula}
                      </span>
                    </span>
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0 self-start"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectHistoria(item);
                  }}
                >
                  <Eye className="h-4 w-4" aria-hidden="true" />
                  Ver completa
                </Button>
              </div>

              {item.diagnostico?.trim() ? (
                <div className="rounded-lg border border-sky-100 bg-sky-50/70 px-3 py-2 text-xs">
                  <span className="font-semibold text-sky-900">
                    Diagnóstico:{' '}
                  </span>
                  <span className="text-sky-950">{item.diagnostico}</span>
                </div>
              ) : null}

              <p className="line-clamp-3 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-700">
                {item.observacion}
              </p>
            </CardContent>
          </Card>
        </article>
      ))}
    </div>
  );
}
