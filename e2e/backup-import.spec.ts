import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('shows a keyboard-reachable backup file selector', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Importar backup' })).toBeVisible();

  const fileInput = page.getByLabel('Selecionar arquivo .c12f');
  await expect(fileInput).toHaveAttribute('accept', '.c12f');
  await fileInput.focus();
  await expect(fileInput).toBeFocused();
});

test('opens the workspace after a valid backup upload', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-valido.c12f',
  });

  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible();
  await expect(page.getByText('Saldo do mês')).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Navegação principal' }),
  ).toBeVisible();
  await expect(page.getByRole('button', { name: 'Fazer backup' })).toBeVisible();
});

test('restores the imported workspace after a browser reload', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-persistido.c12f',
  });
  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible();

  await page.reload();

  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible();
});

test('updates a current-month payment and persists the Summary state', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-pagamentos.c12f',
  });

  await expect(page.getByText('Saldo do mês')).toBeVisible();
  const rent = page.getByRole('row', { name: /Aluguel/ });
  await expect(rent.getByText('Pendente')).toBeVisible();

  await page.getByRole('button', { name: 'Marcar Aluguel como pago' }).click();
  await expect(rent.getByText('Pago')).toBeVisible();
  await expect(page.getByText('Alterações não exportadas')).toBeVisible();

  await page.reload();
  await expect(
    page.getByRole('row', { name: /Aluguel/ }).getByText('Pago'),
  ).toBeVisible();
});

test('adds current-month extra income from the Summary', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-renda-extra.c12f',
  });

  await page.getByRole('textbox', { name: 'Renda extra do mês' }).fill('500,00');
  await page.getByRole('button', { name: 'Salvar renda extra' }).click();
  await expect(page.getByText('R$ 4.300,00').first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('R$ 4.300,00').first()).toBeVisible();
});

test('shows imported finance history in the Summary', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(
      createValidBackup(5000, [
        {
          accounts: [],
          categories: [],
          month: 9,
          totalExpenses: 1500,
          totalIncome: 4000,
          year: 2026,
        },
      ]),
    ),
    mimeType: 'application/json',
    name: 'backup-historico.c12f',
  });

  await expect(page.getByRole('heading', { name: 'Histórico' })).toBeVisible();
  await expect(page.getByText('Set/2026')).toBeVisible();
  await expect(page.getByText('R$ 2.500,00')).toBeVisible();
});

test('shows salary allocation and goal indicators in the Summary', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(
      createValidBackup(5000, [
        {
          accounts: [],
          categories: [],
          month: 8,
          totalExpenses: 1000,
          totalIncome: 5000,
          year: 2026,
        },
        {
          accounts: [],
          categories: [],
          month: 9,
          totalExpenses: 1400,
          totalIncome: 5000,
          year: 2026,
        },
      ]),
    ),
    mimeType: 'application/json',
    name: 'backup-indicadores.c12f',
  });

  await expect(
    page.getByRole('heading', { name: 'Distribuição da renda' }),
  ).toBeVisible();
  await expect(page.getByText('Dentro da meta')).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Tendência de gastos' }),
  ).toBeVisible();
});

test('tracks paid and reviewed accounts in contextual payments', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-pagamentos-contextual.c12f',
  });

  await page.getByRole('button', { name: 'Ver pagamentos' }).click();
  await expect(page.getByRole('heading', { name: 'Pagamentos' })).toBeVisible();
  await page.getByRole('button', { name: 'Marcar Aluguel como pago' }).click();
  await page.getByRole('button', { name: 'Marcar Aluguel como revisado' }).click();
  await expect(page.getByText('Pago')).toBeVisible();
  await expect(page.getByText('Revisado')).toBeVisible();
  await page.getByRole('button', { name: 'Voltar ao resumo' }).click();
  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible();
});

test('adjusts a current-month account value from payments', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-ajuste-pagamento.c12f',
  });
  await page.getByRole('button', { name: 'Ver pagamentos' }).click();
  const amount = page.getByLabel('Valor de Aluguel');
  await amount.fill('1500,00');
  await amount.blur();
  await page.getByRole('button', { name: 'Voltar ao resumo' }).click();
  await expect(page.getByText('R$ 3.500,00').first()).toBeVisible();
});

test('creates an account with a current-month value from payments', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-nova-conta-pagamentos.c12f',
  });
  await page.getByRole('button', { name: 'Ver pagamentos' }).click();
  await page.getByLabel('Nome da nova conta').fill('Energia');
  await page.getByLabel('Vencimento da nova conta').fill('12');
  await page.getByLabel('Valor da nova conta').fill('230,00');
  await page.getByRole('button', { name: 'Adicionar conta com valor' }).click();
  await expect(page.getByRole('row', { name: /Energia/ })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Ver pagamentos' }).click();
  await expect(page.getByLabel('Valor de Energia')).toHaveValue('230,00');
});

test('masks values for the current browser session', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-mascarado.c12f',
  });

  await page.getByRole('button', { name: 'Ocultar valores' }).click();
  await expect(page.getByText('R$ ••••').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Mostrar valores' })).toBeVisible();
});

test('does not expose payment adjustment values while values are hidden', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-pagamento-mascarado.c12f',
  });
  await page.getByRole('button', { name: 'Ocultar valores' }).click();
  await page.getByRole('button', { name: 'Ver pagamentos' }).click();

  await expect(page.getByLabel('Valor de Aluguel')).not.toBeVisible();
  await expect(page.getByText('R$ ••••')).toBeVisible();

  await page.getByRole('button', { name: 'Planejar' }).click();
  await expect(page.getByLabel('Valor de Out/2026')).not.toBeVisible();
});

test('opens charts from the primary navigation', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-graficos.c12f',
  });

  await page.getByRole('button', { name: 'Gráficos' }).click();
  await expect(page.getByRole('heading', { name: 'Gráficos' })).toBeVisible();
  await expect(page.getByText('Comprometimento mensal')).toBeVisible();
  await expect(
    page.getByRole('img', { name: 'Gráfico de Comprometimento mensal' }),
  ).toBeVisible();
});

test('edits a planned value and persists it in the Summary', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-planejamento.c12f',
  });

  await page.getByRole('button', { name: 'Planejar' }).click();
  const currentMonth = page.getByLabel('Valor de Out/2026');
  await currentMonth.fill('1500,00');
  await currentMonth.blur();

  await page.getByRole('button', { name: 'Resumo' }).click();
  await expect(page.getByText('R$ 3.500,00').first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('R$ 3.500,00').first()).toBeVisible();
});

test('applies a planning adjustment over installments', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-ajuste.c12f',
  });
  await page.getByRole('button', { name: 'Planejar' }).click();
  await page.getByLabel('Valor do ajuste').fill('100,00');
  await page.getByLabel('Parcelas').fill('2');
  await page.getByRole('button', { name: 'Adicionar ajuste' }).click();
  await expect(page.getByLabel('Valor de Out/2026')).toHaveValue('1.300,00');
  await expect(page.getByLabel('Valor de Nov/2026')).toHaveValue('100,00');
});

test('imports a pasted monthly value list', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-lista.c12f',
  });
  await page.getByRole('button', { name: 'Planejar' }).click();
  await page.getByLabel('Lista de valores').fill('1500\n250');
  await page.getByRole('button', { name: 'Importar lista' }).click();
  await expect(page.getByLabel('Valor de Out/2026')).toHaveValue('1.500,00');
  await expect(page.getByLabel('Valor de Nov/2026')).toHaveValue('250,00');
});

test('creates registrations and persists them after reload', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-cadastros.c12f',
  });
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await page
    .getByRole('textbox', { exact: true, name: 'Nome da categoria' })
    .fill('Lazer');
  await page.getByRole('button', { name: 'Adicionar categoria' }).click();
  await expect(page.getByRole('button', { name: 'Excluir Lazer' })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await expect(page.getByRole('button', { name: 'Excluir Lazer' })).toBeVisible();
});

test('edits an existing registration without losing its planned value', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-editar-cadastro.c12f',
  });
  await page.getByRole('button', { name: 'Cadastros' }).click();
  const categoryName = page.getByLabel('Nome da categoria Moradia');
  await categoryName.fill('Casa');
  await categoryName.blur();
  await page.getByRole('button', { name: 'Contas', exact: true }).click();
  const accountName = page.getByLabel('Nome da conta Aluguel');
  await accountName.fill('Aluguel principal');
  await accountName.blur();
  await page.getByRole('button', { name: 'Planejar' }).click();
  await expect(page.locator('select').first()).toHaveText('Aluguel principal');
  await expect(page.getByLabel('Valor de Out/2026')).toHaveValue('1.200,00');
});

test('requires confirmation before deleting a registration', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-excluir-cadastro.c12f',
  });
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await page.getByRole('button', { name: 'Excluir Moradia' }).click();
  await expect(page.getByRole('dialog', { name: 'Excluir categoria' })).toBeVisible();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await expect(page.getByRole('button', { name: 'Excluir Moradia' })).toBeVisible();
  await page.getByRole('button', { name: 'Excluir Moradia' }).click();
  await page.getByRole('button', { name: 'Confirmar exclusão' }).click();
  await expect(
    page.getByText('Cadastre uma conta para começar a planejar.'),
  ).not.toBeVisible();
  await page.getByRole('button', { name: 'Planejar' }).click();
  await expect(
    page.getByText('Cadastre uma conta para começar a planejar.'),
  ).toBeVisible();
});

test('reorders categories from registrations', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-ordenar-categoria.c12f',
  });
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await page
    .getByRole('textbox', { exact: true, name: 'Nome da categoria' })
    .fill('Lazer');
  await page.getByRole('button', { name: 'Adicionar categoria' }).click();
  await page.getByRole('button', { name: 'Mover Lazer para cima' }).click();
  await expect(page.locator('.registration-list input').first()).toHaveValue('Lazer');
});

test('edits category propagation details', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-categoria-parcela.c12f',
  });
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await page.getByLabel('Propagação da categoria Moradia').selectOption('installment');
  await page.getByLabel('Fim do parcelamento Moradia').fill('2027-02');
  await page.getByLabel('Fim do parcelamento Moradia').blur();
  await page.reload();
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await expect(page.getByLabel('Fim do parcelamento Moradia')).toHaveValue('2027-02');
});

test('persists a category color', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-cor-categoria.c12f',
  });
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await page.getByLabel('Cor da categoria Moradia').fill('#112233');
  await page.reload();
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await expect(page.getByLabel('Cor da categoria Moradia')).toHaveValue('#112233');
});

test('updates finance settings and reflects salary in the Summary', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-ajustes.c12f',
  });
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByLabel('Salário mensal').fill('6000,00');
  await page.getByRole('button', { name: 'Salvar ajustes' }).click();
  await page.getByRole('button', { name: 'Resumo' }).click();
  await expect(page.getByText('R$ 4.800,00').first()).toBeVisible();
  await page.reload();
  await expect(page.getByText('R$ 4.800,00').first()).toBeVisible();
});

test('advances the rolling finance window after confirmation', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-avanco.c12f',
  });
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByRole('button', { name: 'Avançar mês' }).click();
  await expect(page.getByRole('dialog', { name: 'Avançar mês' })).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar avanço' }).click();
  await page.getByRole('button', { name: 'Resumo' }).click();
  await expect(page.getByText('Nov/2026')).toBeVisible();
});

test('resets browser data only after confirmation', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-reset.c12f',
  });
  await page.getByRole('button', { name: 'Ajustes' }).click();
  await page.getByRole('button', { name: 'Limpar dados deste navegador' }).click();
  await expect(page.getByRole('dialog', { name: 'Limpar dados locais' })).toBeVisible();
  await page.getByRole('button', { exact: true, name: 'Limpar dados' }).click();
  await expect(page.getByRole('heading', { name: 'Importar backup' })).toBeVisible();
});

test('keeps local work until a replacement import is confirmed', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-atual.c12f',
  });
  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible();

  await page.getByRole('button', { name: 'Importar' }).click();
  await expect(page.getByRole('dialog', { name: 'Substituir backup' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible();

  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup(6000)),
    mimeType: 'application/json',
    name: 'backup-novo.c12f',
  });
  await page.getByRole('button', { name: 'Substituir dados atuais' }).click();

  await expect(page.getByText('R$ 4.800,00').first()).toBeVisible();
});

test('downloads a new compatible backup from the workspace', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-origem.c12f',
  });
  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible();

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Fazer backup' }).click();

  const backup = await download;
  await expect(backup.suggestedFilename()).toMatch(
    /^cycle12-finance-backup-\d{4}-\d{2}-\d{2}\.c12f$/,
  );
  await expect(page.getByText('Backup exportado')).toBeVisible();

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
  await expect(page.getByRole('heading', { name: 'Resumo' })).toBeVisible();
});

test('rejects a malformed backup without opening the workspace', async ({ page }) => {
  await page.goto('/');

  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from('não é JSON'),
    mimeType: 'application/json',
    name: 'invalido.c12f',
  });

  await expect(page.getByText('Arquivo de backup não é um JSON válido.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resumo' })).not.toBeVisible();
});

test('rejects a backup modified after its integrity hash', async ({ page }) => {
  const alteredBackup = JSON.parse(createValidBackup()) as {
    data: { settings: { monthlySalary: number } };
  };
  alteredBackup.data.settings.monthlySalary = 9999;

  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(JSON.stringify(alteredBackup)),
    mimeType: 'application/json',
    name: 'adulterado.c12f',
  });

  await expect(
    page.getByText('Arquivo de backup foi alterado ou está corrompido.'),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resumo' })).not.toBeVisible();
});

test('registers card and renda extra purchases', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(
      createValidBackup(5000, [], {
        accountItems: [
          {
            categoryId: 'moradia',
            dueDay: 5,
            id: 'aluguel',
            name: 'Aluguel',
            sortOrder: 0,
          },
          {
            categoryId: 'cartao',
            dueDay: 10,
            id: 'nubank',
            name: 'Nubank',
            sortOrder: 0,
          },
        ],
        categories: [
          { id: 'moradia', name: 'Moradia', propagation: 'zero', sortOrder: 0 },
          {
            id: 'cartao',
            isCreditCard: true,
            name: 'Cartão',
            propagation: 'zero',
            sortOrder: 1,
          },
        ],
      }),
    ),
    mimeType: 'application/json',
    name: 'backup-nova-compra.c12f',
  });

  await page.getByLabel('Valor da compra').fill('100,00');
  await page.getByRole('button', { name: 'Próxima · Nov/2026' }).click();
  await page.getByLabel('Parcelas').selectOption('3');
  await expect(page.getByText(/^1x de R\$\s33,34 \+ 2x de R\$\s33,33$/)).toBeVisible();
  await page.getByRole('button', { name: 'Lançar compra' }).click();
  await expect(page.getByLabel('Valor da compra')).toHaveValue('');

  await page.getByRole('textbox', { name: 'Renda extra do mês' }).fill('500,00');
  await page.getByRole('button', { name: 'Salvar renda extra' }).click();
  await page.getByRole('button', { name: 'Renda extra', exact: true }).click();
  await page.getByLabel('Valor da compra').fill('200,00');
  await page.getByRole('button', { name: 'Lançar compra' }).click();
  await expect(page.getByRole('textbox', { name: 'Renda extra do mês' })).toHaveValue(
    '300,00',
  );

  await page.reload();
  await expect(page.getByRole('textbox', { name: 'Renda extra do mês' })).toHaveValue(
    '300,00',
  );
  await page.getByRole('button', { name: 'Planejar' }).click();
  await page.getByLabel('Conta').selectOption({ label: 'Nubank' });
  await expect(page.getByLabel('Valor de Out/2026')).toHaveValue('');
  await expect(page.getByLabel('Valor de Nov/2026')).toHaveValue('33,34');
  await expect(page.getByLabel('Valor de Dez/2026')).toHaveValue('33,33');
  await expect(page.getByLabel('Valor de Jan/2027')).toHaveValue('33,33');
});

function createValidBackup(
  monthlySalary = 5000,
  monthHistory: unknown[] = [],
  dataOverrides: Record<string, unknown> = {},
): string {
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
      monthlyValues: [
        { accountItemId: 'aluguel', amount: 1200, month: 10, year: 2026 },
      ],
      monthHistory,
      paymentStatuses: [],
      settings: {
        commitmentDangerThreshold: 90,
        commitmentGoal: 70,
        commitmentWarningThreshold: 70,
        currentMonthExtraBalance: 0,
        monthlySalary,
        summaryVisibleMonthCount: 12,
        windowStartMonth: 10,
        windowStartYear: 2026,
      },
      ...dataOverrides,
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

test('switches registration sections and groups new subscriptions by tag', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByLabel('Selecionar arquivo .c12f').setInputFiles({
    buffer: Buffer.from(createValidBackup()),
    mimeType: 'application/json',
    name: 'backup-assinaturas.c12f',
  });
  await page.getByRole('button', { name: 'Cadastros' }).click();
  await expect(page.getByRole('heading', { name: 'Categorias' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Contas' })).toBeHidden();

  await page.getByRole('button', { name: 'Assinaturas', exact: true }).click();
  await page.getByLabel('Nome da assinatura', { exact: true }).fill('Netflix');
  await page.getByLabel('Valor da assinatura', { exact: true }).fill('39,90');
  await page.getByLabel('Grupo da assinatura', { exact: true }).fill('Streaming');
  await page.getByRole('button', { name: 'Adicionar assinatura' }).click();
  await expect(page.getByRole('heading', { name: 'Streaming' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Excluir Netflix' })).toBeVisible();

  await page.getByRole('button', { name: 'Planejar' }).click();
  await expect(page.getByText('Total dos 12 meses')).toBeVisible();
});
