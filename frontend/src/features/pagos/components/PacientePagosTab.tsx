import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { CreditCard, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DataTable, PagoEstadoBadge, Pagination } from '@/components/shared';
import {
  useConceptosPagoQuery,
  useEstadosPagoQuery,
} from '@/features/catalogos';
import { formatCurrency } from '@/lib/currency';
import { formatDateTime } from '@/lib/date';
import { PagosSubtotalBanner } from '@/features/pagos/components/PagosSubtotalBanner';
import { RegistrarPagoDialog } from '@/features/pagos/components/RegistrarPagoDialog';
import { usePagosPacienteQuery } from '@/features/pagos/hooks/use-pagos';
import type { PagoDetalleDto } from '@/features/pagos/types/pagos';

const ALL_VALUE = '__ALL__';

interface PacientePagosTabProps {
  idPaciente: number;
  pacienteActivo: boolean;
}

export function PacientePagosTab({
  idPaciente,
  pacienteActivo,
}: PacientePagosTabProps) {
  const [idConcepto, setIdConcepto] = useState<number | undefined>(undefined);
  const [idEstado, setIdEstado] = useState<number | undefined>(undefined);
  const [pagina, setPagina] = useState(1);
  const [registrarOpen, setRegistrarOpen] = useState(false);

  const { data: conceptos } = useConceptosPagoQuery();
  const { data: estados } = useEstadosPagoQuery();
  const { data, isLoading, isFetching, error, refetch } =
    usePagosPacienteQuery(idPaciente, {
      idConcepto,
      idEstado,
      pagina,
      registrosPorPagina: 10,
    });

  const items = useMemo(() => data?.items ?? [], [data?.items]);

  const columns = useMemo<ColumnDef<PagoDetalleDto>[]>(
    () => [
      {
        accessorKey: 'fecha',
        header: 'Fecha',
        cell: ({ row }) => (
          <span className="text-sm text-slate-900 tabular-nums">
            {formatDateTime(row.original.fecha)}
          </span>
        ),
      },
      {
        accessorKey: 'conceptoDescripcion',
        header: 'Concepto',
        cell: ({ row }) => (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-900">
              {row.original.conceptoDescripcion}
            </span>
            {row.original.idTurno ? (
              <Badge
                variant="outline"
                className="border-sky-200 bg-sky-50 text-sky-700 tabular-nums"
              >
                Turno #{row.original.idTurno}
              </Badge>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: 'metodoPago',
        header: 'Método',
        cell: ({ row }) => (
          <span className="text-sm text-slate-700">
            {row.original.metodoPago || '—'}
          </span>
        ),
      },
      {
        accessorKey: 'idEstado',
        header: 'Estado',
        cell: ({ row }) => (
          <PagoEstadoBadge
            idEstado={row.original.idEstado}
            descripcion={row.original.estadoDescripcion}
          />
        ),
      },
      {
        accessorKey: 'monto',
        header: () => <div className="text-right">Monto</div>,
        cell: ({ row }) => (
          <div className="text-right font-semibold text-slate-900 tabular-nums">
            {formatCurrency(row.original.monto)}
          </div>
        ),
      },
      {
        id: 'acciones',
        header: () => <span className="sr-only">Acciones</span>,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button asChild variant="outline" size="sm">
              <Link to={`/pagos/${row.original.idPago}/comprobante`}>
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                Comprobante
              </Link>
            </Button>
          </div>
        ),
      },
    ],
    [],
  );

  const hasFilters = idConcepto !== undefined || idEstado !== undefined;

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Historial de pagos</CardTitle>
            <CardDescription>
              Cobros registrados para este paciente y acceso a sus comprobantes.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={idConcepto !== undefined ? String(idConcepto) : ALL_VALUE}
              onValueChange={(val) => {
                setIdConcepto(val === ALL_VALUE ? undefined : Number(val));
                setPagina(1);
              }}
            >
              <SelectTrigger
                className="h-9 w-48"
                aria-label="Filtrar pagos por concepto"
              >
                <SelectValue placeholder="Todos los conceptos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>Todos los conceptos</SelectItem>
                {(conceptos ?? []).map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={idEstado !== undefined ? String(idEstado) : ALL_VALUE}
              onValueChange={(val) => {
                setIdEstado(val === ALL_VALUE ? undefined : Number(val));
                setPagina(1);
              }}
            >
              <SelectTrigger
                className="h-9 w-40"
                aria-label="Filtrar pagos por estado"
              >
                <SelectValue placeholder="Todos los estados" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>Todos los estados</SelectItem>
                {(estados ?? []).map((e) => (
                  <SelectItem key={e.id} value={String(e.id)}>
                    {e.descripcion}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <span
              title={
                !pacienteActivo
                  ? 'El paciente debe estar activo para registrar nuevos cobros.'
                  : undefined
              }
            >
              <Button
                type="button"
                size="sm"
                disabled={!pacienteActivo}
                onClick={() => setRegistrarOpen(true)}
              >
                <CreditCard aria-hidden="true" />
                Registrar cobro
              </Button>
            </span>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-0">
          <PagosSubtotalBanner items={items} />

          <DataTable
            columns={columns}
            data={items}
            isLoading={isLoading}
            error={error}
            onRetry={() => void refetch()}
            emptyTitle="Sin pagos registrados"
            emptyDescription={
              hasFilters
                ? 'No hay cobros con los filtros aplicados para este paciente.'
                : 'Este paciente todavía no registra pagos en el sistema.'
            }
            emptyAction={
              hasFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIdConcepto(undefined);
                    setIdEstado(undefined);
                    setPagina(1);
                  }}
                >
                  Limpiar filtros
                </Button>
              ) : pacienteActivo ? (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setRegistrarOpen(true)}
                >
                  <CreditCard aria-hidden="true" />
                  Registrar primer cobro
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
              onPageChange={setPagina}
              disabled={isFetching}
            />
          ) : null}
        </CardContent>
      </Card>

      <RegistrarPagoDialog
        open={registrarOpen}
        onOpenChange={setRegistrarOpen}
        defaultPacienteId={idPaciente}
        lockPaciente
      />
    </div>
  );
}
