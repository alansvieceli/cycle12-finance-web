import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('keeps web edits through an exported and re-imported mobile-compatible backup', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createBackup()),
    mimeType: 'application/json',
    name: 'release-source.c12f',
  });

  await page.getByRole('button', { name: 'Cadastros' }).click();
  await page.getByLabel('Cor da categoria Moradia').fill('#112233');
  await page.getByRole('button', { name: 'Resumo' }).click();
  await page.getByRole('button', { name: 'Ver pagamentos' }).click();
  await page.getByLabel('Nome da nova conta').fill('Energia');
  await page.getByLabel('Vencimento da nova conta').fill('12');
  await page.getByLabel('Valor da nova conta').fill('230,00');
  await page.getByRole('button', { name: 'Adicionar conta com valor' }).click();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Fazer backup' }).click();
  const backup = await download;
  const stream = await backup.createReadStream();
  if (!stream) throw new Error('O navegador não disponibilizou o backup baixado.');
  const chunks: Buffer[] = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));

  await page.getByRole('button', { name: 'Importar' }).click();
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.concat(chunks),
    mimeType: 'application/json',
    name: backup.suggestedFilename(),
  });
  await page.getByRole('button', { name: 'Substituir dados atuais' }).click();
  await expect(page.getByLabel('Valor de Energia')).toHaveValue('230,00');
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await expect(page.getByLabel('Cor da categoria Moradia')).toHaveValue('#112233');
});

function createBackup(): string {
  const payload = {
    app: { name: 'Cycle12 Finance', storageVersion: 2 },
    data: {
      accountItems: [
        {
          categoryId: 'moradia',
          dueDay: 5,
          id: 'aluguel',
          name: 'Aluguel',
          sortOrder: 1,
        },
      ],
      categories: [
        { id: 'moradia', name: 'Moradia', propagation: 'zero', sortOrder: 1 },
      ],
      monthHistory: [],
      monthlyValues: [
        { accountItemId: 'aluguel', amount: 1200, month: 10, year: 2026 },
      ],
      paymentStatuses: [],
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
      subscriptions: [],
    },
    exportedAt: '2026-10-27T00:00:00.000Z',
    format: 'cycle12-finance-backup',
    formatVersion: 1,
  };

  return JSON.stringify({
    ...payload,
    integrity: {
      algorithm: 'SHA-256',
      canonicalPayloadHash: createHash('sha256')
        .update(canonicalStringify(payload))
        .digest('hex'),
    },
  });
}

function canonicalStringify(value: unknown): string {
  return JSON.stringify(sortCanonicalValue(value));
}

function sortCanonicalValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortCanonicalValue);
  if (!value || typeof value !== 'object') return value;

  return Object.keys(value)
    .sort()
    .reduce<Record<string, unknown>>((result, key) => {
      result[key] = sortCanonicalValue((value as Record<string, unknown>)[key]);
      return result;
    }, {});
}
