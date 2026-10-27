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
  expenseData: MonthlyChartPoint[];
  paymentSummary: { totalPaid: number; totalPending: number };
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
    expenseData: buildMonthlyExpenseChartData(state, [month, ...futureMonths]),
    paymentSummary: calculatePaymentSummary(
      state.accountItems,
      state.monthlyValues,
      state.paymentStatuses,
      month,
    ),
    totalExpenses,
  };
}
