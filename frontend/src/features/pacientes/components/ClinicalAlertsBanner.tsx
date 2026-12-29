import { AlertTriangle, Cpu, Droplet, ShieldAlert } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { PacienteInfoDto } from '@/features/pacientes/types/pacientes';

interface ClinicalAlertsBannerProps {
  info?: PacienteInfoDto | null;
}

/**
 * Muestra alertas clínicas de alto contraste sobre la ficha del paciente
 * cuando existen alergias, diabetes, implantes o grupo sanguíneo registrado.
 */
export function ClinicalAlertsBanner({ info }: ClinicalAlertsBannerProps) {
  if (!info) {
    return null;
  }

  const alergias = info.alergias?.trim();
  const grupo = info.grupoSanguineo?.trim();
  const hasAnyAlert = Boolean(
    alergias || info.diabetico || info.implantes || grupo,
  );

  if (!hasAnyAlert) {
    return null;
  }

  return (
    <div
      role="region"
      aria-label="Alertas clínicas del paciente"
      className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50/60 p-4 sm:flex-row sm:items-start sm:justify-between"
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          {alergias ? (
            <Badge
              variant="outline"
              className="gap-1.5 border-rose-300 bg-rose-100 text-rose-800"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              Alergias registradas
            </Badge>
          ) : null}

          {info.diabetico ? (
            <Badge
              variant="outline"
              className="gap-1.5 border-amber-300 bg-amber-100 text-amber-900"
            >
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
              Diabético
            </Badge>
          ) : null}

          {info.implantes ? (
            <Badge
              variant="outline"
              className="gap-1.5 border-purple-300 bg-purple-100 text-purple-900"
            >
              <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
              Implantes
            </Badge>
          ) : null}

          {grupo ? (
            <Badge
              variant="outline"
              className="gap-1.5 border-sky-300 bg-sky-100 text-sky-900"
            >
              <Droplet className="h-3.5 w-3.5" aria-hidden="true" />
              Grupo sanguíneo: <span className="font-bold">{grupo}</span>
            </Badge>
          ) : null}
        </div>

        {alergias ? (
          <p className="text-sm font-medium text-rose-900">
            <span className="font-semibold">Alergias:</span> {alergias}
          </p>
        ) : null}
      </div>
    </div>
  );
}
