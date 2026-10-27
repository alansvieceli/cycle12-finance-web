import type { MonthlyValue, MonthNumber } from './types';

export function setMonthlyValueAmount(
  values: MonthlyValue[],
  accountItemId: string,
  month: { month: MonthNumber; year: number },
  amount: number,
): MonthlyValue[] {
  const existing = values.find(
    (value) =>
      value.accountItemId === accountItemId &&
      value.month === month.month &&
      value.year === month.year,
  );
  if (!existing) return [...values, { accountItemId, amount, ...month }];
  return values.map((value) => (value === existing ? { ...value, amount } : value));
}

export function adjustMonthlyValue(
  values: MonthlyValue[],
  accountItemId: string,
  start: { month: MonthNumber; year: number },
  amount: number,
  operation: 'add' | 'subtract',
  installments: number,
): MonthlyValue[] {
  const count = operation === 'add' ? Math.max(1, Math.min(12, installments)) : 1;
  return Array.from({ length: count }).reduce<MonthlyValue[]>((current, _, index) => {
    const date = new Date(start.year, start.month - 1 + index, 1);
    const month = {
      month: (date.getMonth() + 1) as MonthNumber,
      year: date.getFullYear(),
    };
    const existing =
      current.find(
        (value) =>
          value.accountItemId === accountItemId &&
          value.month === month.month &&
          value.year === month.year,
      )?.amount ?? 0;
    const next =
      operation === 'add' ? existing + amount : Math.max(0, existing - amount);
    return setMonthlyValueAmount(current, accountItemId, month, next);
  }, values);
}
