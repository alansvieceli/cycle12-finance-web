import type { MonthNumber } from './types';

type Entry = { amount: number; month: MonthNumber; year: number };
type ParseResult = { ok: true; entries: Entry[] } | { ok: false; invalidLine?: number };
const amountPattern = /^\d+(?:,\d{1,2})?$/;

export function parseMonthlyValueList(
  value: string,
  months: readonly Pick<Entry, 'month' | 'year'>[],
): ParseResult {
  if (!value.trim()) return { ok: false };
  const lines = value.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
  const entries: Entry[] = [];
  for (const [index, month] of months.slice(0, lines.length).entries()) {
    const line = lines[index]?.trim() ?? '';
    if (!line) {
      entries.push({ amount: 0, ...month });
      continue;
    }
    if (!amountPattern.test(line)) return { invalidLine: index + 1, ok: false };
    entries.push({ amount: Number(line.replace(',', '.')), ...month });
  }
  return { entries, ok: true };
}
