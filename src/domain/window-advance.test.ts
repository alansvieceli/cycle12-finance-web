import { expect, test } from 'vitest';
import type { FinanceState } from './types';
import {
  advanceWindow,
  getNextWindowStart,
  shouldAdvanceWindow,
} from './window-advance';

const state: FinanceState = {
  accountItems: [
    { categoryId: 'fixed', dueDay: 10, id: 'rent', name: 'Aluguel', sortOrder: 1 },
    { categoryId: 'zero', dueDay: 8, id: 'card', name: 'Cartão', sortOrder: 2 },
    { categoryId: 'installment', dueDay: 5, id: 'loan', name: 'Parcela', sortOrder: 3 },
  ],
  categories: [
    { id: 'fixed', name: 'Fixo', propagation: 'fixed', sortOrder: 1 },
    { id: 'zero', name: 'Variável', propagation: 'zero', sortOrder: 2 },
    {
      id: 'installment',
      installmentEndDate: '2027-05-01',
      name: 'Parcelado',
      propagation: 'installment',
      sortOrder: 3,
    },
  ],
  monthHistory: Array.from({ length: 12 }, (_, index) => ({
    accounts: [],
    categories: [],
    month: ((index % 12) + 1) as FinanceState['settings']['windowStartMonth'],
    totalExpenses: 0,
    totalIncome: 0,
    year: 2025,
  })),
  monthlyValues: [
    { accountItemId: 'rent', amount: 1000, month: 6, year: 2026 },
    { accountItemId: 'card', amount: 500, month: 6, year: 2026 },
    { accountItemId: 'loan', amount: 200, month: 6, year: 2026 },
    { accountItemId: 'rent', amount: 1000, month: 5, year: 2027 },
    { accountItemId: 'card', amount: 500, month: 5, year: 2027 },
    { accountItemId: 'loan', amount: 200, month: 5, year: 2027 },
  ],
  paymentStatuses: [
    { accountItemId: 'rent', isPaid: true, month: 6, year: 2026 },
    { accountItemId: 'card', isPaid: true, month: 7, year: 2026 },
  ],
  settings: {
    commitmentDangerThreshold: 90,
    commitmentGoal: 70,
    commitmentWarningThreshold: 80,
    currentMonthExtraBalance: 100,
    monthlySalary: 3000,
    summaryVisibleMonthCount: 12,
    windowStartMonth: 6,
    windowStartYear: 2026,
  },
  subscriptions: [],
};

test('advances the window with propagation, history, and cleared outgoing state', () => {
  expect(shouldAdvanceWindow(2026, 6, 2026, 6)).toBe(false);
  expect(getNextWindowStart(state)).toEqual({ month: 7, year: 2026 });
  const next = advanceWindow(state, 2026, 7);
  expect(next.settings).toMatchObject({
    currentMonthExtraBalance: 0,
    windowStartMonth: 7,
  });
  expect(next.paymentStatuses).not.toContainEqual(
    expect.objectContaining({ accountItemId: 'rent', month: 6, year: 2026 }),
  );
  expect(next.monthHistory).toHaveLength(12);
  expect(next.monthlyValues).toContainEqual({
    accountItemId: 'rent',
    amount: 1000,
    month: 6,
    year: 2027,
  });
  expect(next.monthlyValues).toContainEqual({
    accountItemId: 'card',
    amount: 0,
    month: 6,
    year: 2027,
  });
  expect(next.monthlyValues).toContainEqual({
    accountItemId: 'loan',
    amount: 0,
    month: 6,
    year: 2027,
  });
});

test('stops installment propagation for an invalid end date', () => {
  const next = advanceWindow(
    {
      ...state,
      categories: state.categories.map((category) =>
        category.id === 'installment'
          ? { ...category, installmentEndDate: 'invalid' }
          : category,
      ),
    },
    2026,
    7,
  );
  expect(next.monthlyValues).toContainEqual({
    accountItemId: 'loan',
    amount: 0,
    month: 6,
    year: 2027,
  });
});
