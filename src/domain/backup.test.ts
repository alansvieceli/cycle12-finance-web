import { expect, test } from 'vitest';
import {
  canonicalStringify,
  createBackupContent,
  parseAndValidateBackupContent,
} from './backup';
import type { FinanceState } from './types';

const validData = {
  accountItems: [
    { categoryId: 'moradia', dueDay: 5, id: 'aluguel', name: 'Aluguel', sortOrder: 0 },
  ],
  categories: [
    {
      color: '#112233',
      id: 'moradia',
      installmentEndDate: '2027-01-01',
      name: 'Moradia',
      propagation: 'installment',
      sortOrder: 0,
    },
  ],
  monthHistory: [
    {
      accounts: [
        {
          amount: 1000,
          categoryId: 'moradia',
          dueDay: 5,
          id: 'aluguel',
          name: 'Aluguel',
        },
      ],
      categories: [{ color: '#112233', id: 'moradia', name: 'Moradia', total: 1000 }],
      month: 9,
      totalExpenses: 1000,
      totalIncome: 5000,
      year: 2026,
    },
  ],
  monthlyValues: [{ accountItemId: 'aluguel', amount: 1000, month: 10, year: 2026 }],
  paymentStatuses: [
    { accountItemId: 'aluguel', isPaid: true, isReviewed: true, month: 10, year: 2026 },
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
  subscriptions: [{ amount: 49.9, id: 'streaming', name: 'Streaming', tag: 'Lazer' }],
} satisfies FinanceState;

test('validates a mobile-compatible backup with every finance collection', async () => {
  const content = buildBackup(validData);

  await expect(parseAndValidateBackupContent(content, testHash)).resolves.toEqual(
    validData,
  );
});

test('creates a mobile-compatible backup that restores the complete state', async () => {
  const content = await createBackupContent(
    validData,
    testHash,
    '2026-10-27T00:00:00.000Z',
  );

  await expect(parseAndValidateBackupContent(content, testHash)).resolves.toEqual(
    validData,
  );
});

test('preserves the credit card mark across a backup round trip', async () => {
  const data = {
    ...validData,
    categories: [{ ...validData.categories[0], isCreditCard: true }],
  } satisfies FinanceState;
  const content = await createBackupContent(data, testHash, '2026-10-27T00:00:00.000Z');

  const restored = await parseAndValidateBackupContent(content, testHash);

  expect(restored.categories[0].isCreditCard).toBe(true);
});

test('restores a backup without the credit card mark as not a card', async () => {
  const restored = await parseAndValidateBackupContent(
    buildBackup(validData),
    testHash,
  );

  expect(restored.categories[0].isCreditCard).toBeUndefined();
});

test('drops a non-true credit card mark', async () => {
  const data = {
    ...validData,
    categories: [{ ...validData.categories[0], isCreditCard: 'yes' }],
  };

  const restored = await parseAndValidateBackupContent(buildBackup(data), testHash);

  expect(restored.categories[0].isCreditCard).toBeUndefined();
});

test('normalizes collections omitted by older mobile backups', async () => {
  const legacyData = {
    ...validData,
    monthHistory: undefined,
    settings: {
      ...validData.settings,
      summaryVisibleMonthCount: undefined,
      visibleMonthCount: 6,
      windowStartMonth: undefined,
      windowStartYear: undefined,
    },
    subscriptions: undefined,
  };

  await expect(
    parseAndValidateBackupContent(buildBackup(legacyData), testHash),
  ).resolves.toMatchObject({
    monthHistory: [],
    settings: { summaryVisibleMonthCount: 6 },
    subscriptions: [],
  });
});

test('rejects a backup whose content changed after its integrity hash', async () => {
  const altered = JSON.parse(buildBackup(validData)) as {
    data: { settings: { monthlySalary: number } };
  };
  altered.data.settings.monthlySalary = 9999;

  await expect(
    parseAndValidateBackupContent(JSON.stringify(altered), testHash),
  ).rejects.toThrow('alterado ou está corrompido');
});

test.each([
  [
    'formato',
    (backup: Record<string, unknown>) => (backup.format = 'outro'),
    'Formato',
  ],
  ['versão', (backup: Record<string, unknown>) => (backup.formatVersion = 2), 'Versão'],
  [
    'origem',
    (backup: Record<string, unknown>) => (backup.app = { name: 'Outro' }),
    'origem',
  ],
  [
    'integridade',
    (backup: Record<string, unknown>) => (backup.integrity = null),
    'Integridade',
  ],
  [
    'algoritmo',
    (backup: Record<string, unknown>) =>
      (backup.integrity = { algorithm: 'MD5', canonicalPayloadHash: 'x' }),
    'Algoritmo',
  ],
  [
    'hash',
    (backup: Record<string, unknown>) =>
      (backup.integrity = { algorithm: 'SHA-256', canonicalPayloadHash: 1 }),
    'Hash',
  ],
  ['data', (backup: Record<string, unknown>) => (backup.exportedAt = 1), 'Data'],
  [
    'conteúdo',
    (backup: Record<string, unknown>) => (backup.data = []),
    'Dados financeiros',
  ],
])('rejects an envelope with invalid %s', async (_field, change, message) => {
  const backup = JSON.parse(buildBackup(validData)) as Record<string, unknown>;
  change(backup);

  await expect(
    parseAndValidateBackupContent(JSON.stringify(backup), testHash),
  ).rejects.toThrow(message);
});

test.each([
  [
    'invalid category propagation',
    (data: ReturnType<typeof cloneValidData>) =>
      (data.categories[0].propagation = 'wrong' as unknown as 'installment'),
    'Propagação',
  ],
  [
    'account referencing a missing category',
    (data: ReturnType<typeof cloneValidData>) =>
      (data.accountItems[0].categoryId = 'ausente'),
    'categoria inexistente',
  ],
  [
    'monthly value referencing a missing account',
    (data: ReturnType<typeof cloneValidData>) =>
      (data.monthlyValues[0].accountItemId = 'ausente'),
    'conta inexistente',
  ],
  [
    'payment with a non-boolean status',
    (data: ReturnType<typeof cloneValidData>) =>
      (data.paymentStatuses[0].isPaid = 'sim' as unknown as true),
    'Status de pagamento',
  ],
  [
    'negative subscription amount',
    (data: ReturnType<typeof cloneValidData>) => (data.subscriptions[0].amount = -1),
    'Valor da assinatura',
  ],
  [
    'out-of-range commitment threshold',
    (data: ReturnType<typeof cloneValidData>) =>
      (data.settings.commitmentWarningThreshold = 101),
    'Alerta de comprometimento',
  ],
  [
    'out-of-range visible month count',
    (data: ReturnType<typeof cloneValidData>) =>
      (data.settings.summaryVisibleMonthCount = 13),
    'Meses de visualização',
  ],
  [
    'out-of-range start month',
    (data: ReturnType<typeof cloneValidData>) =>
      (data.settings.windowStartMonth = 13 as unknown as 10),
    'Mês do backup',
  ],
])('rejects %s', async (_name, change, message) => {
  const data = cloneValidData();
  change(data);

  await expect(
    parseAndValidateBackupContent(buildBackup(data), testHash),
  ).rejects.toThrow(message);
});

function buildBackup(data: unknown): string {
  const payload = {
    app: { name: 'Cycle12 Finance', storageVersion: 2 },
    data,
    exportedAt: '2026-10-27T00:00:00.000Z',
    format: 'cycle12-finance-backup',
    formatVersion: 1,
  };

  return JSON.stringify({
    ...payload,
    integrity: {
      algorithm: 'SHA-256',
      canonicalPayloadHash: testHash(canonicalStringify(payload)),
    },
  });
}

function testHash(payload: string): string {
  return `test:${payload}`;
}

function cloneValidData() {
  return structuredClone(validData);
}
