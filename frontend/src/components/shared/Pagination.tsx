import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';

interface PaginationProps {
  paginaActual: number;
  totalPaginas: number;
  totalRegistros: number;
  registrosPorPagina: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: readonly number[];
  disabled?: boolean;
  className?: string;
}

export function Pagination({
  paginaActual,
  totalPaginas,
  totalRegistros,
  registrosPorPagina,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  disabled = false,
  className,
}: PaginationProps) {
  const safeTotalPages = Math.max(totalPaginas, 1);
  const hasRecords = totalRegistros > 0;
  const start = hasRecords ? (paginaActual - 1) * registrosPorPagina + 1 : 0;
  const end = hasRecords
    ? Math.min(paginaActual * registrosPorPagina, totalRegistros)
    : 0;

  const canGoPrev = paginaActual > 1 && !disabled;
  const canGoNext = paginaActual < safeTotalPages && !disabled;

  return (
    <div
      className={cn(
        'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden',
        className,
      )}
    >
      <p className="text-sm text-slate-500 tabular-nums">
        {hasRecords ? (
          <>
            Mostrando{' '}
            <span className="font-medium text-slate-900">
              {start}–{end}
            </span>{' '}
            de{' '}
            <span className="font-medium text-slate-900">{totalRegistros}</span>{' '}
            {totalRegistros === 1 ? 'registro' : 'registros'}
          </>
        ) : (
          'Sin registros'
        )}
      </p>

      <div className="flex flex-wrap items-center gap-3">
        {onPageSizeChange ? (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Por página</span>
            <Select
              value={String(registrosPorPagina)}
              onValueChange={(val) => onPageSizeChange(Number(val))}
              disabled={disabled}
            >
              <SelectTrigger
                className="h-8 w-[72px] text-xs"
                aria-label="Registros por página"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(paginaActual - 1)}
            disabled={!canGoPrev}
            aria-label="Página anterior"
          >
            <ChevronLeft aria-hidden="true" />
            Anterior
          </Button>
          <span className="min-w-[84px] text-center text-xs font-medium text-slate-600 tabular-nums">
            Pág. {hasRecords ? paginaActual : 0} / {hasRecords ? safeTotalPages : 0}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onPageChange(paginaActual + 1)}
            disabled={!canGoNext}
            aria-label="Página siguiente"
          >
            Siguiente
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
