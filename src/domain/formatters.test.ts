import { expect, test } from 'vitest';
import {
  currencyFormatter,
  formatEditableAmount,
  formatMonthLabel,
  maskCurrency,
  parseEditableAmount,
  percentageFormatter,
} from './formatters';

test('formats Brazilian money input and abbreviated month labels', () => {
  expect(formatEditableAmount(1234.5)).toBe('1.234,50');
  expect(formatEditableAmount(Number.NaN)).toBe('');
  expect(formatMonthLabel(2026, 9)).toBe('Set/2026');
  expect(maskCurrency(1, true)).toBe('R$ ••••');
  expect(maskCurrency(1, false)).toBe(currencyFormatter.format(1));
  expect(percentageFormatter.format(0.1)).toContain('10,0');
});

test('parses Brazilian money input', () => {
  expect(parseEditableAmount(' 2.340,45 ')).toBe(2340.45);
  expect(parseEditableAmount('')).toBe(0);
  expect(parseEditableAmount('abc')).toBeNull();
  expect(parseEditableAmount('-1')).toBeNull();
});
