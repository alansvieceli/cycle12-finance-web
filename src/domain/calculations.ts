import type {
  AccountItem,
  Category,
  FinanceSettings,
  MonthlyPaymentStatus,
  MonthlyValue,
  MonthNumber,
} from './types';

export type ProjectionMonth = {
  year: number;
  month: MonthNumber;
  key: string;
  isCurrentMonth: boolean;
};
export type CategoryMonthTotal = { categoryId: string; total: number };
export type PaymentSummary = { totalPaid: number; totalPending: number };

export function createProjectionMonths(
  startDate = new Date(),
  count = 12,
): ProjectionMonth[] {
  const safeCount = Math.max(0, Math.min(count, 12));
  return Array.from({ length: safeCount }, (_, index) => {
    const date = new Date(startDate.getFullYear(), startDate.getMonth() + index, 1);
    const month = (date.getMonth() + 1) as MonthNumber;
    return {
      isCurrentMonth: index === 0,
      key: `${date.getFullYear()}-${String(month).padStart(2, '0')}`,
      month,
      year: date.getFullYear(),
    };
  });
}

export function calculateCategoryTotal(
  categoryId: string,
  accountItems: AccountItem[],
  monthlyValues: MonthlyValue[],
  projectionMonth: Pick<ProjectionMonth, 'month' | 'year'>,
) {
  const accountIds = new Set(
    accountItems
      .filter((item) => item.categoryId === categoryId)
      .map((item) => item.id),
  );
  return monthlyValues
    .filter(
      (value) =>
        accountIds.has(value.accountItemId) &&
        value.month === projectionMonth.month &&
        value.year === projectionMonth.year,
    )
    .reduce((total, value) => total + value.amount, 0);
}

export function calculateCategoryTotals(
  categories: Category[],
  accountItems: AccountItem[],
  monthlyValues: MonthlyValue[],
  projectionMonth: Pick<ProjectionMonth, 'month' | 'year'>,
): CategoryMonthTotal[] {
  return categories.map((category) => ({
    categoryId: category.id,
    total: calculateCategoryTotal(
      category.id,
      accountItems,
      monthlyValues,
      projectionMonth,
    ),
  }));
}

export function calculateMonthlyTotalExpenses(
  categories: Category[],
  accountItems: AccountItem[],
  monthlyValues: MonthlyValue[],
  projectionMonth: Pick<ProjectionMonth, 'month' | 'year'>,
) {
  return calculateCategoryTotals(
    categories,
    accountItems,
    monthlyValues,
    projectionMonth,
  ).reduce((total, category) => total + category.total, 0);
}

export function calculateSalaryCommitmentPercentage(expenses: number, salary: number) {
  return salary > 0 ? expenses / salary : null;
}

export function calculateAvailableIncome(
  settings: FinanceSettings,
  projectionMonth: Pick<ProjectionMonth, 'isCurrentMonth'>,
) {
  return (
    settings.monthlySalary +
    (projectionMonth.isCurrentMonth ? settings.currentMonthExtraBalance : 0)
  );
}

export function calculateIncomeCommitmentPercentage(
  expenses: number,
  settings: FinanceSettings,
  projectionMonth: Pick<ProjectionMonth, 'isCurrentMonth'>,
) {
  return calculateSalaryCommitmentPercentage(
    expenses,
    calculateAvailableIncome(settings, projectionMonth),
  );
}

export function calculateSurplusOrShortfall(
  settings: FinanceSettings,
  expenses: number,
  projectionMonth: Pick<ProjectionMonth, 'isCurrentMonth'>,
) {
  return calculateAvailableIncome(settings, projectionMonth) - expenses;
}

export function calculateAccountBalance(availableIncome: number, totalPaid: number) {
  return availableIncome - totalPaid;
}

export function getMonthlyValueAmount(
  monthlyValues: MonthlyValue[],
  accountItemId: string,
  projectionMonth: Pick<ProjectionMonth, 'month' | 'year'>,
) {
  return (
    monthlyValues.find(
      (value) =>
        value.accountItemId === accountItemId &&
        value.month === projectionMonth.month &&
        value.year === projectionMonth.year,
    )?.amount ?? 0
  );
}

export function calculatePaymentSummary(
  accountItems: AccountItem[],
  monthlyValues: MonthlyValue[],
  paymentStatuses: MonthlyPaymentStatus[],
  projectionMonth: Pick<ProjectionMonth, 'month' | 'year'>,
): PaymentSummary {
  return accountItems.reduce<PaymentSummary>(
    (summary, account) => {
      const amount = getMonthlyValueAmount(monthlyValues, account.id, projectionMonth);
      if (isAccountItemPaid(paymentStatuses, account.id, projectionMonth))
        summary.totalPaid += amount;
      else summary.totalPending += amount;
      return summary;
    },
    { totalPaid: 0, totalPending: 0 },
  );
}

export function getCategoryName(categories: Category[], categoryId: string) {
  return categories.find((category) => category.id === categoryId)?.name ?? '-';
}

function findMonthlyStatus(
  statuses: MonthlyPaymentStatus[],
  accountItemId: string,
  month: Pick<ProjectionMonth, 'month' | 'year'>,
) {
  return statuses.find(
    (status) =>
      status.accountItemId === accountItemId &&
      status.month === month.month &&
      status.year === month.year,
  );
}

export function isAccountItemPaid(
  statuses: MonthlyPaymentStatus[],
  accountItemId: string,
  month: Pick<ProjectionMonth, 'month' | 'year'>,
) {
  return findMonthlyStatus(statuses, accountItemId, month)?.isPaid ?? false;
}

export function isAccountItemReviewed(
  statuses: MonthlyPaymentStatus[],
  accountItemId: string,
  month: Pick<ProjectionMonth, 'month' | 'year'>,
) {
  return findMonthlyStatus(statuses, accountItemId, month)?.isReviewed ?? false;
}

export function toggleAccountPayment(
  statuses: MonthlyPaymentStatus[],
  accountItemId: string,
  month: Pick<ProjectionMonth, 'month' | 'year'>,
) {
  const existing = findMonthlyStatus(statuses, accountItemId, month);
  if (!existing) return [...statuses, { accountItemId, isPaid: true, ...month }];
  return statuses.map((status) =>
    status === existing ? { ...status, isPaid: !status.isPaid } : status,
  );
}

export function toggleAccountReview(
  statuses: MonthlyPaymentStatus[],
  accountItemId: string,
  month: Pick<ProjectionMonth, 'month' | 'year'>,
) {
  const existing = findMonthlyStatus(statuses, accountItemId, month);
  if (!existing)
    return [...statuses, { accountItemId, isPaid: false, isReviewed: true, ...month }];
  return statuses.map((status) =>
    status === existing ? { ...status, isReviewed: !status.isReviewed } : status,
  );
}
