import {
  calculateCategoryTotals,
  calculateIncomeCommitmentPercentage,
  calculateMonthlyTotalExpenses,
  calculateSurplusOrShortfall,
  type ProjectionMonth,
} from './calculations';
import { formatMonthLabel } from './formatters';
import { sortCategories } from './sorting';
import type { FinanceState } from './types';

export const CHART_PALETTE = [
  '#9B59B6',
  '#32D078',
  '#FFC845',
  '#FF5D6C',
  '#6EA8FF',
  '#B78CFF',
  '#FF8AC8',
  '#B7C0CC',
  '#00D4AA',
  '#48DBFB',
  '#5F27CD',
  '#C44569',
  '#A3CB38',
  '#E17055',
  '#778CA3',
  '#FFEAA7',
];
const MIN_BAR_RATIO = 0.02;
export type MonthlyChartPoint = { key: string; label: string; value: number };
export type CategoryChartPoint = {
  categoryId: string;
  color: string;
  label: string;
  value: number;
};
export type CommitmentChartPoint = {
  key: string;
  label: string;
  percentage: number | null;
  color: string;
};

export function calculateBalanceTotal(points: MonthlyChartPoint[]) {
  return points.reduce((total, point) => total + point.value, 0);
}
export function calculateNegativeBalanceTotal(points: MonthlyChartPoint[]) {
  return points.reduce((total, point) => total + Math.min(point.value, 0), 0);
}
export function calculateBalanceBarRatio(value: number, maxAbsoluteValue: number) {
  if (value === 0 || maxAbsoluteValue <= 0) return 0;
  return Math.max(Math.min(Math.abs(value) / maxAbsoluteValue, 1), MIN_BAR_RATIO);
}

export function buildMonthlyExpenseChartData(
  state: FinanceState,
  months: ProjectionMonth[],
): MonthlyChartPoint[] {
  const categories = sortCategories(state.categories);
  return months.map((month) => ({
    key: month.key,
    label: formatShortMonthLabel(month),
    value: calculateMonthlyTotalExpenses(
      categories,
      state.accountItems,
      state.monthlyValues,
      month,
    ),
  }));
}

export function buildSurplusShortfallChartData(
  state: FinanceState,
  months: ProjectionMonth[],
) {
  return buildMonthlyExpenseChartData(state, months).map((point) => {
    const month = months.find((candidate) => candidate.key === point.key);
    return month
      ? {
          ...point,
          value: calculateSurplusOrShortfall(state.settings, point.value, month),
        }
      : point;
  });
}

export function buildCurrentMonthCategoryChartData(
  state: FinanceState,
  month: ProjectionMonth,
): CategoryChartPoint[] {
  const categories = sortCategories(state.categories);
  return calculateCategoryTotals(
    categories,
    state.accountItems,
    state.monthlyValues,
    month,
  )
    .filter((total) => total.total > 0)
    .map((total) => {
      const index = categories.findIndex(
        (category) => category.id === total.categoryId,
      );
      const category = categories[index];
      return {
        categoryId: total.categoryId,
        color:
          category?.color ?? CHART_PALETTE[Math.max(0, index) % CHART_PALETTE.length],
        label: category?.name ?? '-',
        value: total.total,
      };
    });
}

export function buildMonthlyCommitmentChartData(
  state: FinanceState,
  months: ProjectionMonth[],
): CommitmentChartPoint[] {
  const categories = sortCategories(state.categories);
  return months.map((month) => {
    const expenses = calculateMonthlyTotalExpenses(
      categories,
      state.accountItems,
      state.monthlyValues,
      month,
    );
    const percentage = calculateIncomeCommitmentPercentage(
      expenses,
      state.settings,
      month,
    );
    return {
      color:
        resolveCommitmentColor(
          percentage,
          state.settings.commitmentWarningThreshold,
          state.settings.commitmentDangerThreshold,
        ) ?? '#F5F7FA',
      key: month.key,
      label: formatShortMonthLabel(month),
      percentage,
    };
  });
}

function resolveCommitmentColor(value: number | null, warning: number, danger: number) {
  if (value === null) return null;
  if (danger > 0 && value > danger / 100) return '#FF5D6C';
  if (warning > 0 && value > warning / 100) return '#FFC845';
  return null;
}
function formatShortMonthLabel(month: ProjectionMonth) {
  return formatMonthLabel(month.year, month.month).split('/')[0].slice(0, 3);
}
