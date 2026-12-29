import { useMemo } from 'react';
import { Wallet } from 'lucide-react';
import { formatCurrency } from '@/lib/currency';
import type { PagoDetalleDto } from '@/features/pagos/types/pagos';

interface PagosSubtotalBannerProps {
  items: PagoDetalleDto[];
}

export function PagosSubtotalBanner({ items }: PagosSubtotalBannerProps) {
  const subtotal = useMemo(
    () => items.reduce((acc, item) => acc + item.monto, 0),
    [items],
  );

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1.5 rounded-xl border border-sky-200 bg-sky-50/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2 text-sm text-sky-950">
        <Wallet className="h-4 w-4 shrink-0 text-sky-600" aria-hidden="true" />
        <div>
          <span className="font-medium">Subtotal en esta página: </span>
          <span className="font-bold tabular-nums">
            {formatCurrency(subtotal)}
          </span>
        </div>
      </div>
      <p className="text-xs text-sky-800">
        Suma calculada únicamente sobre los {items.length}{' '}
        {items.length === 1 ? 'registro visible' : 'registros visibles'} en la
        página actual.
      </p>
    </div>
  );
}
