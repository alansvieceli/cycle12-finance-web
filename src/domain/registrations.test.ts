import { expect, test } from 'vitest';
import {
  addAccount,
  addCategory,
  addSubscription,
  deleteAccount,
  deleteCategory,
  deleteSubscription,
} from './registrations';
import type { FinanceState } from './types';

const state: FinanceState = {
  accountItems: [
    { categoryId: 'home', dueDay: 5, id: 'rent', name: 'Aluguel', sortOrder: 1 },
  ],
  categories: [{ id: 'home', name: 'Moradia', propagation: 'zero', sortOrder: 1 }],
  monthHistory: [],
  monthlyValues: [{ accountItemId: 'rent', amount: 1000, month: 10, year: 2026 }],
  paymentStatuses: [{ accountItemId: 'rent', isPaid: true, month: 10, year: 2026 }],
  settings: {
    commitmentDangerThreshold: 90,
    commitmentGoal: 70,
    commitmentWarningThreshold: 80,
    currentMonthExtraBalance: 0,
    monthlySalary: 5000,
    summaryVisibleMonthCount: 12,
    windowStartMonth: 10,
    windowStartYear: 2026,
  },
  subscriptions: [],
};

test('adds a category with the next sort order', () => {
  expect(
    addCategory(state, { id: 'food', name: 'Alimentação' }).categories,
  ).toContainEqual({
    id: 'food',
    name: 'Alimentação',
    propagation: 'zero',
    sortOrder: 2,
  });
});

test('removes category accounts and their dependent values and statuses', () => {
  expect(deleteCategory(state, 'home')).toMatchObject({
    accountItems: [],
    categories: [],
    monthlyValues: [],
    paymentStatuses: [],
  });
});

test('adds accounts and subscriptions and removes their own data', () => {
  const withAccount = addAccount(state, {
    categoryId: 'home',
    dueDay: 10,
    id: 'internet',
    name: 'Internet',
  });
  expect(withAccount.accountItems).toContainEqual({
    categoryId: 'home',
    dueDay: 10,
    id: 'internet',
    name: 'Internet',
    sortOrder: 2,
  });
  expect(deleteAccount(withAccount, 'rent')).toMatchObject({
    accountItems: [{ id: 'internet' }],
    monthlyValues: [],
    paymentStatuses: [],
  });

  const withSubscription = addSubscription(state, {
    amount: 49.9,
    id: 'streaming',
    name: 'Streaming',
    tag: 'Lazer',
  });
  expect(deleteSubscription(withSubscription, 'streaming').subscriptions).toEqual([]);
});
