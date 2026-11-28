import { createHash } from 'node:crypto';
import { expect, test } from 'vitest';
import { createBackupContent } from './backup';
import type { FinanceState } from './types';

const state: FinanceState = {
  accountItems: [
    { categoryId: 'home', dueDay: 5, id: 'rent', name: 'Aluguel', sortOrder: 1 },
  ],
  categories: [
    {
      color: '#112233',
      id: 'home',
      isCreditCard: true,
      name: 'Moradia',
      propagation: 'installment',
      installmentEndDate: '2027-02',
      sortOrder: 1,
    },
  ],
  monthHistory: [],
  monthlyValues: [{ accountItemId: 'rent', amount: 1200, month: 10, year: 2026 }],
  paymentStatuses: [
    { accountItemId: 'rent', isPaid: true, isReviewed: true, month: 10, year: 2026 },
  ],
  settings: {
    commitmentDangerThreshold: 90,
    commitmentGoal: 70,
    commitmentWarningThreshold: 70,
    currentMonthExtraBalance: 0,
    monthlySalary: 5000,
    summaryVisibleMonthCount: 12,
    windowStartMonth: 10,
    windowStartYear: 2026,
  },
  subscriptions: [{ amount: 29.9, id: 'music', name: 'Música', tag: 'Lazer' }],
};

test('exports a backup accepted by the mobile validator', async () => {
  const { parseAndValidateBackupContent } = await import(
    '../../../cycle12-finance-app/src/lib/financeBackup'
  );
  const hash = (payload: string) => createHash('sha256').update(payload).digest('hex');
  const content = await createBackupContent(state, hash, '2026-10-27T00:00:00.000Z');

  await expect(parseAndValidateBackupContent(content, hash)).resolves.toMatchObject({
    accountItems: state.accountItems,
    categories: state.categories,
    monthlyValues: state.monthlyValues,
    paymentStatuses: state.paymentStatuses,
    settings: state.settings,
    subscriptions: state.subscriptions,
  });
});
