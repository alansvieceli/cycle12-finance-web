export const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  currency: 'BRL',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
  style: 'currency',
});
export const percentageFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 1,
  minimumFractionDigits: 1,
  style: 'percent',
});
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'short' });

export function formatEditableAmount(value: number) {
  if (!Number.isFinite(value) || value === 0) return '';
  return new Intl.NumberFormat('pt-BR', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  }).format(value);
}

export function maskCurrency(value: number, hidden: boolean) {
  return hidden ? 'R$ ••••' : currencyFormatter.format(value);
}

export function formatMonthLabel(year: number, month: number) {
  const label = `${monthFormatter.format(new Date(year, month - 1, 1)).replace(/\.$/, '')}/${year}`;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Parses `2.340,45` as 2340.45; empty is 0, invalid or negative is null. */
export function parseEditableAmount(value: string): number | null {
  const normalized = value.trim().replaceAll('.', '').replace(',', '.');
  if (!normalized) return 0;
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}
