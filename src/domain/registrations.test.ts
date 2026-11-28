import { expect, test } from 'vitest';
import {
  addAccount,
  addCategory,
  addSubscription,
  deleteAccount,
  deleteCategory,
  deleteSubscription,
  moveCategory,
  updateAccount,
  updateCategory,
  updateSubscription,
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

test('updates registrations without removing their referenced finance data', () => {
  const updatedCategory = updateCategory(state, 'home', {
    name: 'Casa',
    propagation: 'fixed',
  });
  expect(updatedCategory.categories[0]).toMatchObject({
    id: 'home',
    name: 'Casa',
    propagation: 'fixed',
    sortOrder: 1,
  });
  expect(updatedCategory.monthlyValues).toEqual(state.monthlyValues);

  expect(
    updateCategory(state, 'home', {
      color: '#112233',
      installmentEndDate: '2027-02',
      name: 'Moradia',
      propagation: 'installment',
    }).categories[0],
  ).toMatchObject({
    color: '#112233',
    installmentEndDate: '2027-02',
    propagation: 'installment',
  });

  const updatedAccount = updateAccount(state, 'rent', {
    categoryId: 'home',
    dueDay: 10,
    name: 'Aluguel atualizado',
  });
  expect(updatedAccount.accountItems[0]).toMatchObject({
    id: 'rent',
    dueDay: 10,
    name: 'Aluguel atualizado',
  });
  expect(updatedAccount.paymentStatuses).toEqual(state.paymentStatuses);

  const withSubscription = addSubscription(state, {
    amount: 49.9,
    id: 'streaming',
    name: 'Streaming',
  });
  expect(
    updateSubscription(withSubscription, 'streaming', {
      amount: 59.9,
      name: 'Vídeo',
      tag: 'Lazer',
    }).subscriptions,
  ).toContainEqual({
    amount: 59.9,
    id: 'streaming',
    name: 'Vídeo',
    tag: 'Lazer',
  });
});

test('moves a category by swapping its sort order with the adjacent category', () => {
  const twoCategories: FinanceState = {
    ...state,
    categories: [
      ...state.categories,
      { id: 'food', name: 'Alimentação', propagation: 'zero', sortOrder: 2 },
    ],
  };

  expect(moveCategory(twoCategories, 'food', 'up').categories).toEqual([
    { id: 'home', name: 'Moradia', propagation: 'zero', sortOrder: 2 },
    { id: 'food', name: 'Alimentação', propagation: 'zero', sortOrder: 1 },
  ]);
});

test('updateCategory stores only a true credit card mark', () => {
  const marked = updateCategory(state, 'home', {
    isCreditCard: true,
    name: 'Moradia',
    propagation: 'zero',
  });
  expect(marked.categories[0]?.isCreditCard).toBe(true);
  const unmarked = updateCategory(marked, 'home', {
    isCreditCard: false,
    name: 'Moradia',
    propagation: 'zero',
  });
  expect(unmarked.categories[0]?.isCreditCard).toBeUndefined();
});
