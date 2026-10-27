import { calculateSubscriptionsMonthlyTotal } from './subscriptions';
import type {
  AccountItem,
  Category,
  FinanceState,
  MonthHistoryEntry,
  MonthlyValue,
  MonthNumber,
} from './types';

type MonthReference = { year: number; month: MonthNumber };
const WINDOW_MONTH_COUNT = 12;
const MAX_HISTORY_ENTRIES = 12;

export function shouldAdvanceWindow(
  windowStartYear: number,
  windowStartMonth: MonthNumber,
  nowYear: number,
  nowMonth: MonthNumber,
) {
  return (
    toMonthIndex({ month: nowMonth, year: nowYear }) >
    toMonthIndex({ month: windowStartMonth, year: windowStartYear })
  );
}

export function advanceWindow(
  state: FinanceState,
  nowYear: number,
  nowMonth: MonthNumber,
): FinanceState {
  if (
    !shouldAdvanceWindow(
      state.settings.windowStartYear,
      state.settings.windowStartMonth,
      nowYear,
      nowMonth,
    )
  )
    return state;
  return advanceWindow(advanceWindowOneStep(state), nowYear, nowMonth);
}

export function getNextWindowStart(state: FinanceState): MonthReference {
  return addMonths(
    { month: state.settings.windowStartMonth, year: state.settings.windowStartYear },
    1,
  );
}

function advanceWindowOneStep(state: FinanceState): FinanceState {
  const oldest = {
    month: state.settings.windowStartMonth,
    year: state.settings.windowStartYear,
  };
  const nextStart = addMonths(oldest, 1);
  const trailing = addMonths(oldest, WINDOW_MONTH_COUNT);
  const remainingValues = state.monthlyValues.filter(
    (value) => !isSameMonth(value, oldest),
  );
  return {
    ...state,
    monthHistory: [buildHistoryEntry(state, oldest), ...state.monthHistory].slice(
      0,
      MAX_HISTORY_ENTRIES,
    ),
    monthlyValues: [
      ...remainingValues,
      ...buildTrailingMonthValues(
        state.categories,
        state.accountItems,
        remainingValues,
        trailing,
      ),
    ],
    paymentStatuses: state.paymentStatuses.filter(
      (status) => !isSameMonth(status, oldest),
    ),
    settings: {
      ...state.settings,
      currentMonthExtraBalance: 0,
      windowStartMonth: nextStart.month,
      windowStartYear: nextStart.year,
    },
  };
}

function buildHistoryEntry(
  state: FinanceState,
  oldest: MonthReference,
): MonthHistoryEntry {
  const accountAmounts = state.accountItems.map((account) => ({
    account,
    amount:
      state.monthlyValues.find(
        (value) => value.accountItemId === account.id && isSameMonth(value, oldest),
      )?.amount ?? 0,
  }));
  const categoriesById = new Map(
    state.categories.map((category) => [category.id, category]),
  );
  const totalsByCategory = new Map<string, number>();
  for (const { account, amount } of accountAmounts) {
    totalsByCategory.set(
      account.categoryId,
      (totalsByCategory.get(account.categoryId) ?? 0) + amount,
    );
  }
  return {
    accounts: accountAmounts.map(({ account, amount }) => ({
      amount,
      categoryId: account.categoryId,
      dueDay: account.dueDay,
      id: account.id,
      name: account.name,
    })),
    categories: [...totalsByCategory].map(([id, total]) => {
      const category = categoriesById.get(id);
      return {
        color: category?.color,
        id,
        name: category?.name ?? id,
        sortOrder: category?.sortOrder,
        total,
      };
    }),
    month: oldest.month,
    subscriptions: state.subscriptions.map(({ amount, id, name, tag }) => ({
      amount,
      id,
      name,
      tag,
    })),
    subscriptionsTotal: calculateSubscriptionsMonthlyTotal(state.subscriptions),
    totalExpenses: accountAmounts.reduce((total, { amount }) => total + amount, 0),
    totalIncome: state.settings.monthlySalary + state.settings.currentMonthExtraBalance,
    year: oldest.year,
  };
}

function buildTrailingMonthValues(
  categories: Category[],
  accounts: AccountItem[],
  values: MonthlyValue[],
  month: MonthReference,
): MonthlyValue[] {
  return accounts.map((account) => ({
    accountItemId: account.id,
    amount: getPropagatedAmount(
      categories.find((category) => category.id === account.categoryId),
      account.id,
      values,
      month,
    ),
    month: month.month,
    year: month.year,
  }));
}

function getPropagatedAmount(
  category: Category | undefined,
  accountId: string,
  values: MonthlyValue[],
  month: MonthReference,
) {
  if (!category || category.propagation === 'zero') return 0;
  if (
    category.propagation === 'installment' &&
    isAfterInstallmentEndDate(month, category.installmentEndDate)
  )
    return 0;
  return (
    values
      .filter((value) => value.accountItemId === accountId)
      .sort((left, right) => toMonthIndex(right) - toMonthIndex(left))[0]?.amount ?? 0
  );
}

function isAfterInstallmentEndDate(month: MonthReference, endDate: string | undefined) {
  if (!endDate) return true;
  const [yearText, monthText] = endDate.split('-');
  const year = Number(yearText);
  const endMonth = Number(monthText);
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(endMonth) ||
    endMonth < 1 ||
    endMonth > 12
  )
    return true;
  return toMonthIndex(month) > toMonthIndex({ month: endMonth as MonthNumber, year });
}

function addMonths(month: MonthReference, increment: number): MonthReference {
  const date = new Date(month.year, month.month - 1 + increment, 1);
  return { month: (date.getMonth() + 1) as MonthNumber, year: date.getFullYear() };
}
function isSameMonth(
  value: Pick<MonthReference, 'month' | 'year'>,
  month: MonthReference,
) {
  return value.month === month.month && value.year === month.year;
}
function toMonthIndex(month: Pick<MonthReference, 'month' | 'year'>) {
  return month.year * 12 + month.month;
}
