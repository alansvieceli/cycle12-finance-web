import { expect, test } from 'vitest';
import {
  type CategoryPropagation,
  createDefaultFinanceSettings,
  emptyFinanceState,
} from './types';

test('creates an empty state using the supplied start month', () => {
  const propagation: CategoryPropagation = 'installment';
  expect(propagation).toBe('installment');
  expect(createDefaultFinanceSettings(new Date(2026, 5, 1))).toMatchObject({
    windowStartMonth: 6,
    windowStartYear: 2026,
  });
  expect(emptyFinanceState).toMatchObject({
    accountItems: [],
    categories: [],
    subscriptions: [],
  });
});
