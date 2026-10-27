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

test('derives salary allocation, goal status, and spending trend', () => {
  const summary = buildSummaryData({
    ...state,
    monthHistory: [
      {
        accounts: [],
        categories: [],
        month: 4,
        totalExpenses: 1600,
        totalIncome: 3000,
        year: 2026,
      },
      {
        accounts: [],
        categories: [],
        month: 5,
        totalExpenses: 2400,
        totalIncome: 3000,
        year: 2026,
      },
    ],
  });

  expect(summary.salaryAllocation).toEqual({
    allocated: 2000,
    available: 3500,
    remaining: 1500,
  });
  expect(summary.goalStatus).toBe('dentro da meta');
  expect(summary.expenseTrend).toEqual({
    average: 2000,
    difference: 0,
    direction: 'estável',
  });
});

test('marks commitment close to the configured goal', () => {
  const summary = buildSummaryData({
    ...state,
    settings: { ...state.settings, currentMonthExtraBalance: 0 },
  });

  expect(summary.goalStatus).toBe('quase na meta');
});
