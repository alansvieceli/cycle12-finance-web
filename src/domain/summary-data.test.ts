import { expect, test } from 'vitest';
import { buildSummaryData } from './summary-data';
import type { FinanceState } from './types';

const state: FinanceState = {
  accountItems: [
    { categoryId: 'home', dueDay: 10, id: 'rent', name: 'Aluguel', sortOrder: 1 },
    { categoryId: 'food', dueDay: 8, id: 'market', name: 'Mercado', sortOrder: 2 },
  ],
  categories: [
    { id: 'home', name: 'Moradia', propagation: 'fixed', sortOrder: 1 },
    { id: 'food', name: 'Alimentação', propagation: 'zero', sortOrder: 2 },
  ],
  monthHistory: [],
  monthlyValues: [
    { accountItemId: 'rent', amount: 1200, month: 6, year: 2026 },
    { accountItemId: 'market', amount: 800, month: 6, year: 2026 },
    { accountItemId: 'rent', amount: 1000, month: 7, year: 2026 },
  ],
  paymentStatuses: [{ accountItemId: 'rent', isPaid: true, month: 6, year: 2026 }],
  settings: {
    commitmentDangerThreshold: 90,
    commitmentGoal: 70,
    commitmentWarningThreshold: 80,
    currentMonthExtraBalance: 500,
    monthlySalary: 3000,
    summaryVisibleMonthCount: 2,
    windowStartMonth: 6,
    windowStartYear: 2026,
  },
  subscriptions: [],
};

test('builds the current-month dashboard from finance state', () => {
  expect(buildSummaryData(state)).toMatchObject({
    availableIncome: 3500,
    balance: 1500,
    commitment: 2000 / 3500,
    currentMonth: { month: 6, year: 2026 },
    paymentSummary: { totalPaid: 1200, totalPending: 800 },
    totalExpenses: 2000,
  });
  expect(
    buildSummaryData(state).categoryData.map((category) => category.label),
  ).toEqual(['Moradia', 'Alimentação']);
  expect(buildSummaryData(state).accounts.map((account) => account.name)).toEqual([
    'Mercado',
    'Aluguel',
  ]);
  expect(buildSummaryData(state).expenseData.map((month) => month.value)).toEqual([
    2000, 1000,
  ]);
});
