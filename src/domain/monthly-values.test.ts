import { expect, test } from 'vitest';
import { adjustMonthlyValue, setMonthlyValueAmount } from './monthly-values';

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

test('adds an adjustment across installments without going below zero on subtraction', () => {
  expect(
    adjustMonthlyValue(
      [{ accountItemId: 'rent', amount: 100, month: 10, year: 2026 }],
      'rent',
      { month: 10, year: 2026 },
      50,
      'add',
      2,
    ),
  ).toEqual([
    { accountItemId: 'rent', amount: 150, month: 10, year: 2026 },
    { accountItemId: 'rent', amount: 50, month: 11, year: 2026 },
  ]);
  expect(
    adjustMonthlyValue([], 'rent', { month: 10, year: 2026 }, 50, 'subtract', 1),
  ).toEqual([{ accountItemId: 'rent', amount: 0, month: 10, year: 2026 }]);
});
