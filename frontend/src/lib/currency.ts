const CURRENCY_LOCALE = import.meta.env.VITE_CURRENCY_LOCALE || 'es-AR';
const CURRENCY_CODE = import.meta.env.VITE_CURRENCY_CODE || 'ARS';

const formatter = new Intl.NumberFormat(CURRENCY_LOCALE, {
  style: 'currency',
  currency: CURRENCY_CODE,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return formatter.format(Number.isFinite(amount) ? amount : 0);
}
