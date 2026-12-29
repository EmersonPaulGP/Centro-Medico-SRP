import { Activity, ArrowLeft, Printer } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState, PageHeader } from '@/components/shared';
import { ApiNormalizedError } from '@/lib/api-error';
import { formatCurrency } from '@/lib/currency';
import { formatDateTime } from '@/lib/date';
import { useComprobantePagoQuery } from '@/features/pagos/hooks/use-pagos';

export function ComprobantePagoPage() {
  const { id } = useParams<{ id: string }>();
  const pagoId = Number(id);

  const {
    data: comprobante,
    isLoading,
    error,
    refetch,
  } = useComprobantePagoQuery(pagoId);

  if (!Number.isInteger(pagoId) || pagoId <= 0) {
    return (
      <div className="space-y-6">
        <PageHeader title="Comprobante de pago" backTo="/pagos" />
        <ErrorState
          title="Identificador inválido"
          message="El identificador de pago indicado en la URL no es válido."
        />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[460px] w-full rounded-xl" />
      </div>
    );
  }

  if (error || !comprobante) {
    return (
      <div className="space-y-6">
        <PageHeader title="Comprobante de pago" backTo="/pagos" />
        <ErrorState
          title={
            error instanceof ApiNormalizedError && error.status === 404
              ? 'Comprobante no encontrado'
              : 'No se pudo emitir el comprobante'
          }
          message={
            error instanceof Error
              ? error.message
              : 'Verificá que el pago exista e intentá nuevamente.'
          }
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  const numeroFormateado = String(comprobante.numeroComprobante).padStart(
    6,
    '0',
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6 print:max-w-none print:space-y-0">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button asChild variant="outline" size="sm">
          <Link to="/pagos">
            <ArrowLeft aria-hidden="true" />
            Volver a pagos
          </Link>
        </Button>

        <Button type="button" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          Imprimir / Guardar PDF
        </Button>
      </div>

      <Card className="overflow-hidden border-slate-300 bg-white shadow-sm print:rounded-none print:border print:border-slate-300 print:shadow-none">
        <CardContent className="space-y-6 p-6 sm:p-8 print:p-6">
          <header className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white print:border print:border-slate-300 print:bg-slate-900">
                <Activity className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-0.5">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  {comprobante.centroMedicoNombre}
                </h1>
                <p className="text-xs text-slate-600 tabular-nums">
                  CUIT: {comprobante.centroMedicoCuit}
                </p>
                <p className="text-xs text-slate-600">
                  {comprobante.centroMedicoDireccion}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-left sm:text-right print:bg-white">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Comprobante de Pago
              </p>
              <p className="text-lg font-bold text-slate-900 tabular-nums">
                N° {numeroFormateado}
              </p>
              <p className="text-xs text-slate-600 tabular-nums">
                Emitido: {formatDateTime(comprobante.fechaEmision)}
              </p>
            </div>
          </header>

          <section className="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:grid-cols-3 print:bg-white">
            <div>
              <p className="text-xs font-medium text-slate-500">Paciente</p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {comprobante.pacienteNombre}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">DNI</p>
              <p className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">
                {comprobante.pacienteDni}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Domicilio</p>
              <p className="mt-0.5 text-sm text-slate-800">
                {comprobante.pacienteDomicilio || 'No registrado'}
              </p>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600 print:bg-slate-100">
                  <th className="px-4 py-3">Concepto</th>
                  <th className="px-4 py-3">Método de pago</th>
                  <th className="px-4 py-3 text-right">Importe</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="px-4 py-3.5 align-top">
                    <p className="font-medium text-slate-900">
                      {comprobante.concepto}
                    </p>
                    {comprobante.idTurno ? (
                      <Badge
                        variant="outline"
                        className="mt-1 border-sky-200 bg-sky-50 text-sky-700 tabular-nums"
                      >
                        Turno #{comprobante.idTurno}
                      </Badge>
                    ) : null}
                  </td>
                  <td className="px-4 py-3.5 align-top text-slate-700">
                    {comprobante.metodoPago}
                  </td>
                  <td className="px-4 py-3.5 text-right align-top font-medium text-slate-900 tabular-nums">
                    {formatCurrency(comprobante.subtotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {comprobante.observacion?.trim() ? (
            <section className="rounded-lg border border-slate-200 bg-slate-50/50 p-3.5 text-xs print:bg-white">
              <p className="font-semibold uppercase tracking-wide text-slate-500">
                Observaciones
              </p>
              <p className="mt-1 whitespace-pre-wrap text-slate-700">
                {comprobante.observacion}
              </p>
            </section>
          ) : null}

          <Separator />

          <footer className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <p className="text-xs text-slate-500">
              Documento digital emitido por {comprobante.centroMedicoNombre}.
              Válido como constancia de pago de servicios médicos.
            </p>

            <div className="min-w-[220px] space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-right print:bg-white">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatCurrency(comprobante.subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-1.5 text-base font-bold text-slate-900">
                <span>Total</span>
                <span className="tabular-nums">
                  {formatCurrency(comprobante.total)}
                </span>
              </div>
            </div>
          </footer>
        </CardContent>
      </Card>
    </div>
  );
}
