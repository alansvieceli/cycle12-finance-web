import { expect, test } from 'vitest';
import { parseMonthlyValueList } from './monthly-value-list';

const months = [
  { month: 10 as const, year: 2026 },
  { month: 11 as const, year: 2026 },
];

test('parses Brazilian monthly values and ignores a final line break', () => {
  expect(parseMonthlyValueList('1200,50\n', months)).toEqual({
    entries: [{ amount: 1200.5, month: 10, year: 2026 }],
    ok: true,
  });
});

test('rejects malformed monthly values with their line number', () => {
  expect(parseMonthlyValueList('1200\nR$ 50', months)).toEqual({
    invalidLine: 2,
    ok: false,
  });
});
