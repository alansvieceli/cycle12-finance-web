import {
  calculateAvailableIncome,
  calculateIncomeCommitmentPercentage,
  calculateMonthlyTotalExpenses,
  calculatePaymentSummary,
  calculateSurplusOrShortfall,
  createProjectionMonths,
  getMonthlyValueAmount,
  isAccountItemPaid,
  type ProjectionMonth,
} from './calculations';
import {
  buildCurrentMonthCategoryChartData,
  buildMonthlyExpenseChartData,
  type CategoryChartPoint,
  type MonthlyChartPoint,
} from './chart-data';
import { sortAccountItemsByDueDay } from './sorting';
import type { FinanceState } from './types';

export type SummaryAccount = {
  amount: number;
  categoryId: string;
  dueDay: number;
  id: string;
  isPaid: boolean;
  name: string;
};

export type SummaryData = {
  accounts: SummaryAccount[];
  availableIncome: number;
  balance: number;
  categoryData: CategoryChartPoint[];
  commitment: number | null;
  currentMonth: ProjectionMonth;
  expenseTrend: {
    average: number;
    difference: number;
    direction: 'acima' | 'abaixo' | 'estável';
  } | null;
  expenseData: MonthlyChartPoint[];
  goalStatus: 'acima da meta' | 'dentro da meta' | 'quase na meta' | null;
  paymentSummary: { totalPaid: number; totalPending: number };
  salaryAllocation: { allocated: number; available: number; remaining: number };
  totalExpenses: number;
};

export function buildSummaryData(state: FinanceState): SummaryData {
  const [currentMonth, ...futureMonths] = createProjectionMonths(
    new Date(state.settings.windowStartYear, state.settings.windowStartMonth - 1, 1),
    state.settings.summaryVisibleMonthCount,
  );
  const month = currentMonth as ProjectionMonth;
  const totalExpenses = calculateMonthlyTotalExpenses(
    state.categories,
    state.accountItems,
    state.monthlyValues,
    month,
  );
  const availableIncome = calculateAvailableIncome(state.settings, month);

  return {
    accounts: sortAccountItemsByDueDay(state.accountItems).map((account) => ({
      amount: getMonthlyValueAmount(state.monthlyValues, account.id, month),
      categoryId: account.categoryId,
      dueDay: account.dueDay,
      id: account.id,
      isPaid: isAccountItemPaid(state.paymentStatuses, account.id, month),
      name: account.name,
    })),
    availableIncome,
    balance: calculateSurplusOrShortfall(state.settings, totalExpenses, month),
    categoryData: buildCurrentMonthCategoryChartData(state, month),
    commitment: calculateIncomeCommitmentPercentage(
      totalExpenses,
      state.settings,
      month,
    ),
    currentMonth: month,
    expenseTrend: buildExpenseTrend(state, totalExpenses),
    expenseData: buildMonthlyExpenseChartData(state, [month, ...futureMonths]),
    goalStatus: resolveGoalStatus(
      calculateIncomeCommitmentPercentage(totalExpenses, state.settings, month),
      state.settings.commitmentGoal,
    ),
    paymentSummary: calculatePaymentSummary(
      state.accountItems,
      state.monthlyValues,
      state.paymentStatuses,
      month,
    ),
    salaryAllocation: {
      allocated: totalExpenses,
      available: availableIncome,
      remaining: availableIncome - totalExpenses,
    },
    totalExpenses,
  };
}

function buildExpenseTrend(state: FinanceState, currentExpenses: number) {
  if (state.monthHistory.length < 2) return null;
  const average =
    state.monthHistory.reduce((total, entry) => total + entry.totalExpenses, 0) /
    state.monthHistory.length;
  const difference = currentExpenses - average;
  const ratio = average === 0 ? null : difference / average;
  const direction: 'acima' | 'abaixo' | 'estável' =
    ratio === null || Math.abs(ratio) <= 0.02
      ? 'estável'
      : ratio > 0
        ? 'acima'
        : 'abaixo';
  return { average, difference, direction };
}

function resolveGoalStatus(commitment: number | null, goalPercentage: number) {
  if (commitment === null || goalPercentage <= 0) return null;
  const ratio = commitment / (goalPercentage / 100);
  if (ratio < 0.9) return 'dentro da meta';
  return ratio <= 1 ? 'quase na meta' : 'acima da meta';
}
