import { suggestNextCategorySortOrder } from './sorting';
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
