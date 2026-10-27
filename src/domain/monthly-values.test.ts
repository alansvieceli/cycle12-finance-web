import { expect, test } from 'vitest';
import { setMonthlyValueAmount } from './monthly-values';

test('replaces one account value for one projection month without changing other values', () => {
  expect(
    setMonthlyValueAmount(
      [
        { accountItemId: 'rent', amount: 1200, month: 10, year: 2026 },
        { accountItemId: 'rent', amount: 1200, month: 11, year: 2026 },
      ],
      'rent',
      { month: 10, year: 2026 },
      1500,
    ),
  ).toEqual([
    { accountItemId: 'rent', amount: 1500, month: 10, year: 2026 },
    { accountItemId: 'rent', amount: 1200, month: 11, year: 2026 },
  ]);
});

test('adds a value when the account has no value for that month', () => {
  expect(setMonthlyValueAmount([], 'rent', { month: 10, year: 2026 }, 1500)).toEqual([
    { accountItemId: 'rent', amount: 1500, month: 10, year: 2026 },
  ]);
});
