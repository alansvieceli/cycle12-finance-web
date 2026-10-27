import { webcrypto } from 'node:crypto';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { canonicalStringify } from '@/domain/backup';
import { calculateSha256 } from '@/domain/backup-crypto';
import Home from './page';

test('shows the backup import entry point', () => {
  render(<Home />);

  expect(screen.getByRole('heading', { name: 'Importar backup' })).toBeInTheDocument();
});

test('accepts a .c12f file and shows its name after selection', () => {
  const { container } = render(<Home />);
  const { getByLabelText, getByText } = within(container);

  const fileInput = getByLabelText('Selecionar arquivo .c12f');
  const backup = new File(['backup'], 'meu-backup.c12f', {
    type: 'application/json',
  });

  expect(fileInput).toHaveAttribute('accept', '.c12f');

  fireEvent.change(fileInput, { target: { files: [backup] } });

  expect(getByText('Arquivo selecionado: meu-backup.c12f')).toBeInTheDocument();
});

test('shows an error when the selected file is not a valid backup', async () => {
  const { container } = render(<Home />);
  const fileInput = within(container).getByLabelText('Selecionar arquivo .c12f');
  const invalidBackup = new File(['conteúdo inválido'], 'invalido.c12f', {
    type: 'application/json',
  });
  Object.defineProperty(invalidBackup, 'text', {
    value: async () => 'conteúdo inválido',
  });

  fireEvent.change(fileInput, { target: { files: [invalidBackup] } });

  expect(
    await within(container).findByText('Arquivo de backup não é um JSON válido.'),
  ).toBeInTheDocument();
});

test('opens the workspace after a valid backup is selected', async () => {
  vi.stubGlobal('crypto', webcrypto);
  const { container } = render(<Home />);
  const content = await buildValidBackup();
  const backup = new File([content], 'valido.c12f', { type: 'application/json' });
  Object.defineProperty(backup, 'text', { value: async () => content });

  fireEvent.change(within(container).getByLabelText('Selecionar arquivo .c12f'), {
    target: { files: [backup] },
  });

  expect(
    await within(container).findByRole('heading', { name: 'Resumo' }),
  ).toBeInTheDocument();
  expect(
    within(container).getByText('Backup importado: 1 categorias e 1 contas.'),
  ).toBeInTheDocument();

  vi.unstubAllGlobals();
});

async function buildValidBackup(): Promise<string> {
  const payload = {
    app: { name: 'Cycle12 Finance', storageVersion: 2 },
    data: {
      accountItems: [
        {
          categoryId: 'moradia',
          dueDay: 5,
          id: 'aluguel',
          name: 'Aluguel',
          sortOrder: 0,
        },
      ],
      categories: [
        { id: 'moradia', name: 'Moradia', propagation: 'zero', sortOrder: 0 },
      ],
      monthlyValues: [],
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
    },
    exportedAt: '2026-10-27T00:00:00.000Z',
    format: 'cycle12-finance-backup',
    formatVersion: 1,
  };

  return JSON.stringify({
    ...payload,
    integrity: {
      algorithm: 'SHA-256',
      canonicalPayloadHash: await calculateSha256(canonicalStringify(payload)),
    },
  });
}
