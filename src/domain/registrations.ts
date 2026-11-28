import { sortCategories, suggestNextCategorySortOrder } from './sorting';
import type { AccountItem, Category, FinanceState, Subscription } from './types';

export function addCategory(
  state: FinanceState,
  category: Pick<Category, 'id' | 'name'>,
): FinanceState {
  return {
    ...state,
    categories: [
      ...state.categories,
      {
        ...category,
        propagation: 'zero',
        sortOrder: suggestNextCategorySortOrder(state.categories),
      },
    ],
  };
}

export function deleteCategory(state: FinanceState, categoryId: string): FinanceState {
  const accountIds = new Set(
    state.accountItems
      .filter((account) => account.categoryId === categoryId)
      .map((account) => account.id),
  );
  return {
    ...state,
    accountItems: state.accountItems.filter(
      (account) => account.categoryId !== categoryId,
    ),
    categories: state.categories.filter((category) => category.id !== categoryId),
    monthlyValues: state.monthlyValues.filter(
      (value) => !accountIds.has(value.accountItemId),
    ),
    paymentStatuses: state.paymentStatuses.filter(
      (status) => !accountIds.has(status.accountItemId),
    ),
  };
}

export function updateCategory(
  state: FinanceState,
  categoryId: string,
  updates: Pick<
    Category,
    'color' | 'installmentEndDate' | 'isCreditCard' | 'name' | 'propagation'
  >,
): FinanceState {
  return {
    ...state,
    categories: state.categories.map((category) =>
      category.id === categoryId
        ? {
            ...category,
            ...updates,
            isCreditCard: updates.isCreditCard === true ? true : undefined,
          }
        : category,
    ),
  };
}

export function moveCategory(
  state: FinanceState,
  categoryId: string,
  direction: 'down' | 'up',
): FinanceState {
  const categories = sortCategories(state.categories);
  const index = categories.findIndex((category) => category.id === categoryId);
  const adjacent = categories[index + (direction === 'up' ? -1 : 1)];
  const current = categories[index];
  if (!current || !adjacent) return state;

  return {
    ...state,
    categories: state.categories.map((category) => {
      if (category.id === current.id)
        return { ...category, sortOrder: adjacent.sortOrder };
      if (category.id === adjacent.id)
        return { ...category, sortOrder: current.sortOrder };
      return category;
    }),
  };
}

export function addAccount(
  state: FinanceState,
  account: Pick<AccountItem, 'categoryId' | 'dueDay' | 'id' | 'name'>,
): FinanceState {
  return {
    ...state,
    accountItems: [
      ...state.accountItems,
      { ...account, sortOrder: state.accountItems.length + 1 },
    ],
  };
}

export function deleteAccount(state: FinanceState, accountId: string): FinanceState {
  return {
    ...state,
    accountItems: state.accountItems.filter((account) => account.id !== accountId),
    monthlyValues: state.monthlyValues.filter(
      (value) => value.accountItemId !== accountId,
    ),
    paymentStatuses: state.paymentStatuses.filter(
      (status) => status.accountItemId !== accountId,
    ),
  };
}

export function updateAccount(
  state: FinanceState,
  accountId: string,
  updates: Pick<AccountItem, 'categoryId' | 'dueDay' | 'name'>,
): FinanceState {
  return {
    ...state,
    accountItems: state.accountItems.map((account) =>
      account.id === accountId ? { ...account, ...updates } : account,
    ),
  };
}

export function addSubscription(
  state: FinanceState,
  subscription: Subscription,
): FinanceState {
  return { ...state, subscriptions: [...state.subscriptions, subscription] };
}

export function deleteSubscription(
  state: FinanceState,
  subscriptionId: string,
): FinanceState {
  return {
    ...state,
    subscriptions: state.subscriptions.filter(
      (subscription) => subscription.id !== subscriptionId,
    ),
  };
}

export function updateSubscription(
  state: FinanceState,
  subscriptionId: string,
  updates: Pick<Subscription, 'amount' | 'name' | 'tag'>,
): FinanceState {
  return {
    ...state,
    subscriptions: state.subscriptions.map((subscription) =>
      subscription.id === subscriptionId
        ? { ...subscription, ...updates }
        : subscription,
    ),
  };
}
