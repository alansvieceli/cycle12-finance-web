import { describe, expect, test } from 'vitest';
import { currencyFormatter, maskCurrency } from './formatters';
import {
  applyCardPurchase,
  applyExtraIncomePurchase,
  buildCardPurchaseEntries,
  exceedsExtraBalance,
  formatInstallmentPreview,
  getInvoiceMonth,
  getMaxPurchaseInstallments,
  isCurrentInvoiceAvailable,
  splitPurchaseAmount,
  subtractExtraBalance,
} from './purchase';
import { emptyFinanceState } from './types';

const settingsDec2026 = {
  ...emptyFinanceState.settings,
  windowStartMonth: 12 as const,
  windowStartYear: 2026,
};
const settingsNov2026 = {
  ...emptyFinanceState.settings,
  windowStartMonth: 11 as const,
  windowStartYear: 2026,
};
const fmt = (value: number) => currencyFormatter.format(value);

describe('splitPurchaseAmount', () => {
  test('splits evenly', () => {
    expect(splitPurchaseAmount(2340.45, 3)).toEqual([780.15, 780.15, 780.15]);
  });

  test('puts the remainder on the first installment', () => {
    expect(splitPurchaseAmount(100, 3)).toEqual([33.34, 33.33, 33.33]);
    expect(splitPurchaseAmount(0.01, 3)).toEqual([0.01, 0, 0]);
  });

  test('always sums to the total', () => {
    for (const total of [0.29, 19.99, 2340.45, 1000.01]) {
      for (let n = 1; n <= 12; n++) {
        const sum = splitPurchaseAmount(total, n).reduce((a, b) => a + b, 0);
        expect(Math.round(sum * 100)).toBe(Math.round(total * 100));
      }
    }
  });
});

describe('invoice helpers', () => {
  test('computes invoice months', () => {
    expect(getInvoiceMonth(settingsDec2026, 'current')).toEqual({
      month: 12,
      year: 2026,
    });
    expect(getInvoiceMonth(settingsDec2026, 'next')).toEqual({ month: 1, year: 2027 });
  });

  test('checks current invoice availability', () => {
    const state = {
      ...emptyFinanceState,
      settings: settingsDec2026,
      paymentStatuses: [
        { accountItemId: 'a', month: 12 as const, year: 2026, isPaid: true },
      ],
    };
    expect(isCurrentInvoiceAvailable(state, 'a')).toBe(false);
    expect(isCurrentInvoiceAvailable(state, 'b')).toBe(true);
  });

  test('limits installments', () => {
    expect(getMaxPurchaseInstallments('current')).toBe(12);
    expect(getMaxPurchaseInstallments('next')).toBe(11);
  });

  test('builds entries starting at the chosen invoice', () => {
    expect(buildCardPurchaseEntries(settingsNov2026, 'next', 100, 3)).toEqual([
      { month: 12, year: 2026, amount: 33.34 },
      { month: 1, year: 2027, amount: 33.33 },
      { month: 2, year: 2027, amount: 33.33 },
    ]);
  });
});

describe('formatInstallmentPreview', () => {
  test('formats even and uneven installments', () => {
    expect(formatInstallmentPreview([780.15, 780.15, 780.15], false)).toBe(
      `3x de ${fmt(780.15)}`,
    );
    expect(formatInstallmentPreview([33.34, 33.33, 33.33], false)).toBe(
      `1x de ${fmt(33.34)} + 2x de ${fmt(33.33)}`,
    );
  });

  test('masks values when hidden', () => {
    expect(formatInstallmentPreview([780.15, 780.15, 780.15], true)).toBe(
      `3x de ${maskCurrency(0, true)}`,
    );
  });
});

describe('applyCardPurchase', () => {
  test('adds to existing values and creates missing ones', () => {
    const state = {
      ...emptyFinanceState,
      monthlyValues: [
        { accountItemId: 'a', amount: 50, month: 12 as const, year: 2026 },
      ],
      paymentStatuses: [
        { accountItemId: 'a', month: 12 as const, year: 2026, isPaid: true },
      ],
    };
    const next = applyCardPurchase(state, 'a', [
      { month: 12, year: 2026, amount: 33.34 },
      { month: 1, year: 2027, amount: 33.33 },
    ]);
    expect(next.monthlyValues).toEqual([
      { accountItemId: 'a', amount: 83.34, month: 12, year: 2026 },
      { accountItemId: 'a', amount: 33.33, month: 1, year: 2027 },
    ]);
    expect(next.paymentStatuses).toBe(state.paymentStatuses);
  });
});

describe('extra balance', () => {
  const withBalance = (currentMonthExtraBalance: number) => ({
    ...emptyFinanceState,
    settings: { ...emptyFinanceState.settings, currentMonthExtraBalance },
  });

  test('applyExtraIncomePurchase subtracts or leaves state unchanged', () => {
    const state = withBalance(500);
    expect(applyExtraIncomePurchase(state, 200).settings.currentMonthExtraBalance).toBe(
      300,
    );
    expect(applyExtraIncomePurchase(state, 500).settings.currentMonthExtraBalance).toBe(
      0,
    );
    expect(applyExtraIncomePurchase(state, 500.01)).toBe(state);
    expect(applyExtraIncomePurchase(state, 0)).toBe(state);
  });

  test('does not block an exact balance affected by float sums', () => {
    expect(100.1 + 200.2).not.toBe(300.3);
    expect(exceedsExtraBalance(300.3, 100.1 + 200.2)).toBe(false);
    expect(exceedsExtraBalance(300.31, 100.1 + 200.2)).toBe(true);
    expect(
      applyExtraIncomePurchase(withBalance(100.1 + 200.2), 300.3).settings
        .currentMonthExtraBalance,
    ).toBe(0);
  });

  test('subtracts without float residue', () => {
    expect(subtractExtraBalance(100.1 + 200.2, 300.3)).toBe(0);
    expect(subtractExtraBalance(500, 200.05)).toBe(299.95);
  });
});
