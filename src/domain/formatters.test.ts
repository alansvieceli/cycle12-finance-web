import { expect, test } from 'vitest';
import {
  currencyFormatter,
  formatEditableAmount,
  formatMonthLabel,
  maskCurrency,
  parseMaskedAmount,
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

test('parses a cents mask like the mobile app', () => {
  expect(parseMaskedAmount('2')).toBe(0.02);
  expect(parseMaskedAmount('0,020')).toBe(0.2);
  expect(parseMaskedAmount('0,200')).toBe(2);
  expect(parseMaskedAmount('2.340,45')).toBe(2340.45);
  expect(parseMaskedAmount('0,0')).toBe(0);
  expect(parseMaskedAmount('abc')).toBe(0);
  expect(parseMaskedAmount('9'.repeat(20))).toBe(999_999_999.99);
});
