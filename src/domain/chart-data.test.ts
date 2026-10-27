import { expect, test } from 'vitest';
import {
  buildCurrentMonthCategoryChartData,
  buildMonthlyCommitmentChartData,
  buildMonthlyExpenseChartData,
  buildSurplusShortfallChartData,
  calculateBalanceBarRatio,
  calculateBalanceTotal,
  calculateNegativeBalanceTotal,
} from './chart-data';
import type { FinanceState } from './types';

const state: FinanceState = {
  accountItems: [
    { categoryId: 'home', dueDay: 10, id: 'rent', name: 'Aluguel', sortOrder: 1 },
    { categoryId: 'food', dueDay: 8, id: 'market', name: 'Mercado', sortOrder: 2 },
  ],
  categories: [
    { id: 'food', name: 'Mercado', propagation: 'zero', sortOrder: 2 },
    { id: 'home', name: 'Casa', propagation: 'fixed', sortOrder: 1 },
    { id: 'empty', name: 'Vazia', propagation: 'zero', sortOrder: 3 },
  ],
  monthHistory: [],
  monthlyValues: [
    { accountItemId: 'rent', amount: 1000, month: 6, year: 2026 },
    { accountItemId: 'market', amount: 200, month: 6, year: 2026 },
    { accountItemId: 'rent', amount: 800, month: 7, year: 2026 },
  ],
  paymentStatuses: [],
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
const months = [
  { isCurrentMonth: true, key: '2026-06', month: 6 as const, year: 2026 },
  { isCurrentMonth: false, key: '2026-07', month: 7 as const, year: 2026 },
];

test('builds expense, surplus, category, and commitment chart data', () => {
  expect(
    buildMonthlyExpenseChartData(state, months).map((point) => point.value),
  ).toEqual([1200, 800]);
  expect(
    buildSurplusShortfallChartData(state, months).map((point) => point.value),
  ).toEqual([2300, 2200]);
  expect(
    buildCurrentMonthCategoryChartData(state, months[0]).map((point) => point.label),
  ).toEqual(['Casa', 'Mercado']);
  expect(buildMonthlyCommitmentChartData(state, months)[0]).toMatchObject({
    color: '#F5F7FA',
    percentage: 1200 / 3500,
  });
});

test('summarizes and scales balances including edge values', () => {
  const points = [
    { key: 'a', label: 'A', value: -20 },
    { key: 'b', label: 'B', value: 30 },
  ];
  expect(calculateBalanceTotal(points)).toBe(10);
  expect(calculateNegativeBalanceTotal(points)).toBe(-20);
  expect(calculateBalanceBarRatio(1, 1000)).toBe(0.02);
  expect(calculateBalanceBarRatio(0, 1000)).toBe(0);
  expect(calculateBalanceBarRatio(10, 0)).toBe(0);
});
