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
