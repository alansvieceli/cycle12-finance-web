import { describe, expect, test } from 'vitest';
import {
  calculateAccountBalance,
  calculateAvailableIncome,
  calculateCategoryTotal,
  calculateIncomeCommitmentPercentage,
  calculateMonthlyTotalExpenses,
  calculatePaymentSummary,
  calculateSalaryCommitmentPercentage,
  createProjectionMonths,
  getCategoryName,
  getMonthlyValueAmount,
  isAccountItemPaid,
  isAccountItemReviewed,
  toggleAccountPayment,
  toggleAccountReview,
} from './calculations';
import type { AccountItem, Category, FinanceSettings, MonthlyValue } from './types';

const categories: Category[] = [
  { id: 'home', name: 'Casa', propagation: 'fixed', sortOrder: 1 },
  { id: 'card', name: 'Cartão', propagation: 'zero', sortOrder: 2 },
];
const accounts: AccountItem[] = [
  { categoryId: 'home', dueDay: 10, id: 'rent', name: 'Aluguel', sortOrder: 1 },
  { categoryId: 'card', dueDay: 8, id: 'bank', name: 'Banco', sortOrder: 2 },
];
const values: MonthlyValue[] = [
  { accountItemId: 'rent', amount: 1200, month: 6, year: 2026 },
  { accountItemId: 'bank', amount: 800, month: 6, year: 2026 },
];
const settings: FinanceSettings = {
  commitmentDangerThreshold: 90,
  commitmentGoal: 70,
  commitmentWarningThreshold: 80,
  currentMonthExtraBalance: 500,
  monthlySalary: 3000,
  summaryVisibleMonthCount: 12,
  windowStartMonth: 6,
  windowStartYear: 2026,
};

describe('finance calculations', () => {
  test('creates a bounded projection across years', () => {
    expect(createProjectionMonths(new Date(2026, 10, 1), 3)).toEqual([
      { isCurrentMonth: true, key: '2026-11', month: 11, year: 2026 },
      { isCurrentMonth: false, key: '2026-12', month: 12, year: 2026 },
      { isCurrentMonth: false, key: '2027-01', month: 1, year: 2027 },
    ]);
  });

  test('totals expenses and separates paid from pending accounts', () => {
    const month = { month: 6 as const, year: 2026 };
    expect(calculateMonthlyTotalExpenses(categories, accounts, values, month)).toBe(
      2000,
    );
    expect(calculateCategoryTotal('home', accounts, values, month)).toBe(1200);
    expect(getMonthlyValueAmount(values, 'missing', month)).toBe(0);
    expect(
      calculatePaymentSummary(
        accounts,
        values,
        [{ accountItemId: 'rent', isPaid: true, month: 6, year: 2026 }],
        month,
      ),
    ).toEqual({ totalPaid: 1200, totalPending: 800 });
  });

  test('uses the extra balance only for the current month', () => {
    expect(calculateSalaryCommitmentPercentage(100, 0)).toBeNull();
    expect(calculateAccountBalance(100, 40)).toBe(60);
    expect(calculateAvailableIncome(settings, { isCurrentMonth: true })).toBe(3500);
    expect(calculateAvailableIncome(settings, { isCurrentMonth: false })).toBe(3000);
    expect(
      calculateIncomeCommitmentPercentage(2000, settings, { isCurrentMonth: true }),
    ).toBe(2000 / 3500);
    expect(
      calculateIncomeCommitmentPercentage(
        2000,
        { ...settings, currentMonthExtraBalance: 0, monthlySalary: 0 },
        { isCurrentMonth: true },
      ),
    ).toBeNull();
  });

  test('reads and toggles review statuses without changing paid state', () => {
    expect(getCategoryName(categories, 'missing')).toBe('-');
    expect(
      isAccountItemPaid(
        [{ accountItemId: 'rent', isPaid: true, month: 6, year: 2026 }],
        'rent',
        { month: 6, year: 2026 },
      ),
    ).toBe(true);
    expect(isAccountItemReviewed([], 'rent', { month: 6, year: 2026 })).toBe(false);
    expect(toggleAccountReview([], 'rent', { month: 6, year: 2026 })).toEqual([
      { accountItemId: 'rent', isPaid: false, isReviewed: true, month: 6, year: 2026 },
    ]);
    expect(
      toggleAccountReview(
        [
          {
            accountItemId: 'rent',
            isPaid: true,
            isReviewed: true,
            month: 6,
            year: 2026,
          },
        ],
        'rent',
        { month: 6, year: 2026 },
      ),
    ).toEqual([
      { accountItemId: 'rent', isPaid: true, isReviewed: false, month: 6, year: 2026 },
    ]);
  });

  test('toggles payment status while retaining the review flag', () => {
    expect(toggleAccountPayment([], 'rent', { month: 6, year: 2026 })).toEqual([
      { accountItemId: 'rent', isPaid: true, month: 6, year: 2026 },
    ]);
    expect(
      toggleAccountPayment(
        [
          {
            accountItemId: 'rent',
            isPaid: false,
            isReviewed: true,
            month: 6,
            year: 2026,
          },
        ],
        'rent',
        { month: 6, year: 2026 },
      ),
    ).toEqual([
      {
        accountItemId: 'rent',
        isPaid: true,
        isReviewed: true,
        month: 6,
        year: 2026,
      },
    ]);
  });
});
