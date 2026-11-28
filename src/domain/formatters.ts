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

const MAX_MASKED_CENTS = 99_999_999_999;

/**
 * Cents mask like the mobile app: every digit enters from the right,
 * so typing 2, 0, 0 reads 0,02 → 0,20 → 2,00. Non-digits are ignored.
 */
export function parseMaskedAmount(value: string): number {
  const digits = value.replace(/\D/g, '').replace(/^0+/, '');
  if (!digits) return 0;
  return Math.min(Number(digits), MAX_MASKED_CENTS) / 100;
}
