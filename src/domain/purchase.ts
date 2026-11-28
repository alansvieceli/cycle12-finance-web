import { getMonthlyValueAmount, isAccountItemPaid } from './calculations';
import { maskCurrency } from './formatters';
import { setMonthlyValueAmount } from './monthly-values';
import type { FinanceSettings, FinanceState, MonthNumber } from './types';

export type PurchaseInvoice = 'current' | 'next';
export type PurchaseEntry = { month: MonthNumber; year: number; amount: number };

function monthAt(
  year: number,
  month: number,
  offset: number,
): { month: MonthNumber; year: number } {
  const date = new Date(year, month - 1 + offset, 1);
  return { month: (date.getMonth() + 1) as MonthNumber, year: date.getFullYear() };
}

export function splitPurchaseAmount(total: number, installments: number): number[] {
  const count = Math.max(1, Math.floor(installments));
  const cents = Math.round(total * 100);
  const base = Math.floor(cents / count);

  return Array.from(
    { length: count },
    (_, index) => (index === 0 ? base + (cents % count) : base) / 100,
  );
}

export function getInvoiceMonth(
  settings: FinanceSettings,
  invoice: PurchaseInvoice,
): { month: MonthNumber; year: number } {
  return monthAt(
    settings.windowStartYear,
    settings.windowStartMonth,
    invoice === 'next' ? 1 : 0,
  );
}

export function isCurrentInvoiceAvailable(
  state: FinanceState,
  accountItemId: string,
): boolean {
  return !isAccountItemPaid(
    state.paymentStatuses,
    accountItemId,
    getInvoiceMonth(state.settings, 'current'),
  );
}

export function getMaxPurchaseInstallments(invoice: PurchaseInvoice): number {
  return invoice === 'current' ? 12 : 11;
}

export function buildCardPurchaseEntries(
  settings: FinanceSettings,
  invoice: PurchaseInvoice,
  total: number,
  installments: number,
): PurchaseEntry[] {
  const start = getInvoiceMonth(settings, invoice);

  return splitPurchaseAmount(total, installments).map((amount, index) => ({
    ...monthAt(start.year, start.month, index),
    amount,
  }));
}

export function formatInstallmentPreview(amounts: number[], hidden: boolean): string {
  const groups: { amount: number; count: number }[] = [];

  for (const amount of amounts) {
    const last = groups[groups.length - 1];
    if (last?.amount === amount) last.count += 1;
    else groups.push({ amount, count: 1 });
  }

  return groups
    .map(({ amount, count }) => `${count}x de ${maskCurrency(amount, hidden)}`)
    .join(' + ');
}

export function exceedsExtraBalance(amount: number, balance: number): boolean {
  return Math.round(amount * 100) > Math.round(balance * 100);
}

export function subtractExtraBalance(balance: number, amount: number): number {
  return (Math.round(balance * 100) - Math.round(amount * 100)) / 100;
}

export function applyCardPurchase(
  state: FinanceState,
  accountItemId: string,
  entries: PurchaseEntry[],
): FinanceState {
  return {
    ...state,
    monthlyValues: entries.reduce(
      (values, { amount, ...month }) =>
        setMonthlyValueAmount(
          values,
          accountItemId,
          month,
          getMonthlyValueAmount(values, accountItemId, month) + amount,
        ),
      state.monthlyValues,
    ),
  };
}

export function applyExtraIncomePurchase(
  state: FinanceState,
  amount: number,
): FinanceState {
  const balance = state.settings.currentMonthExtraBalance;
  if (amount <= 0 || exceedsExtraBalance(amount, balance)) return state;

  return {
    ...state,
    settings: {
      ...state.settings,
      currentMonthExtraBalance: subtractExtraBalance(balance, amount),
    },
  };
}
