import type {
  AccountItem,
  Category,
  CategoryPropagation,
  FinanceSettings,
  FinanceState,
  MonthHistoryEntry,
  MonthlyPaymentStatus,
  MonthlyValue,
  MonthNumber,
  Subscription,
} from './types';
import { createDefaultFinanceSettings } from './types';

const BACKUP_FORMAT = 'cycle12-finance-backup';
const BACKUP_FORMAT_VERSION = 1;
const BACKUP_HASH_ALGORITHM = 'SHA-256';

type BackupEnvelope = {
  app: { name: 'Cycle12 Finance' };
  data: unknown;
  exportedAt: string;
  format: typeof BACKUP_FORMAT;
  formatVersion: typeof BACKUP_FORMAT_VERSION;
  integrity: {
    algorithm: typeof BACKUP_HASH_ALGORITHM;
    canonicalPayloadHash: string;
  };
};

export type BackupHashFunction = (payload: string) => Promise<string> | string;

export class BackupValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupValidationError';
  }
}

export async function parseAndValidateBackupContent(
  content: string,
  hashPayload: BackupHashFunction,
): Promise<FinanceState> {
  let parsedContent: unknown;

  try {
    parsedContent = JSON.parse(content);
  } catch {
    throw new BackupValidationError('Arquivo de backup não é um JSON válido.');
  }

  const envelope = assertBackupEnvelope(parsedContent);
  const { integrity, ...payload } = envelope;
  const expectedHash = await hashPayload(canonicalStringify(payload));

  if (integrity.canonicalPayloadHash !== expectedHash) {
    throw new BackupValidationError(
      'Arquivo de backup foi alterado ou está corrompido.',
    );
  }

  return validateFinanceState(envelope.data);
}

export async function createBackupContent(
  state: FinanceState,
  hashPayload: BackupHashFunction,
  exportedAt = new Date().toISOString(),
): Promise<string> {
  const payload = {
    app: { name: 'Cycle12 Finance' as const, storageVersion: 2 },
    data: state,
    exportedAt,
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
  };
  const canonicalPayloadHash = await hashPayload(canonicalStringify(payload));

  return JSON.stringify(
    {
      ...payload,
      integrity: { algorithm: BACKUP_HASH_ALGORITHM, canonicalPayloadHash },
    },
    null,
    2,
  );
}

export function canonicalStringify(value: unknown): string {
  return JSON.stringify(sortCanonicalValue(value));
}

function sortCanonicalValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortCanonicalValue);

  if (isRecord(value)) {
    return Object.keys(value)
      .sort()
      .reduce<Record<string, unknown>>((result, key) => {
        result[key] = sortCanonicalValue(value[key]);
        return result;
      }, {});
  }

  return value;
}

function assertBackupEnvelope(value: unknown): BackupEnvelope {
  if (!isRecord(value)) throw new BackupValidationError('Arquivo de backup inválido.');
  if (value.format !== BACKUP_FORMAT) {
    throw new BackupValidationError('Formato de backup inválido.');
  }
  if (value.formatVersion !== BACKUP_FORMAT_VERSION) {
    throw new BackupValidationError('Versão de backup não suportada.');
  }
  if (!isRecord(value.app) || value.app.name !== 'Cycle12 Finance') {
    throw new BackupValidationError('Aplicativo de origem inválido.');
  }
  if (!isRecord(value.integrity)) {
    throw new BackupValidationError('Integridade do backup ausente.');
  }
  if (value.integrity.algorithm !== BACKUP_HASH_ALGORITHM) {
    throw new BackupValidationError('Algoritmo de integridade não suportado.');
  }
  if (typeof value.integrity.canonicalPayloadHash !== 'string') {
    throw new BackupValidationError('Hash de integridade inválido.');
  }
  if (typeof value.exportedAt !== 'string') {
    throw new BackupValidationError('Data de exportação inválida.');
  }
  if (!isRecord(value.data)) {
    throw new BackupValidationError('Dados financeiros ausentes.');
  }

  return value as BackupEnvelope;
}

function validateFinanceState(value: unknown): FinanceState {
  if (!isRecord(value)) throw new BackupValidationError('Dados financeiros inválidos.');

  const categories = validateCategories(value.categories);
  const categoryIds = new Set(categories.map((category) => category.id));
  const accountItems = validateAccountItems(value.accountItems, categoryIds);
  const accountItemIds = new Set(accountItems.map((account) => account.id));

  return {
    accountItems,
    categories,
    monthHistory: validateMonthHistory(value.monthHistory),
    monthlyValues: validateMonthlyValues(value.monthlyValues, accountItemIds),
    paymentStatuses: validatePaymentStatuses(value.paymentStatuses, accountItemIds),
    settings: validateSettings(value.settings),
    subscriptions: validateSubscriptions(value.subscriptions),
  };
}

function validateSettings(value: unknown): FinanceSettings {
  if (!isRecord(value)) {
    throw new BackupValidationError('Configurações do backup inválidas.');
  }

  const defaults = createDefaultFinanceSettings();
  const visibleMonthCount = value.summaryVisibleMonthCount ?? value.visibleMonthCount;

  return {
    commitmentDangerThreshold: validatePercent(
      value.commitmentDangerThreshold,
      'Perigo de comprometimento inválido.',
    ),
    commitmentGoal: validatePercent(
      value.commitmentGoal,
      'Meta de comprometimento inválida.',
    ),
    commitmentWarningThreshold: validatePercent(
      value.commitmentWarningThreshold,
      'Alerta de comprometimento inválido.',
    ),
    currentMonthExtraBalance: validateNumber(
      value.currentMonthExtraBalance,
      'Extra do mês atual inválido.',
    ),
    monthlySalary: validateNumber(value.monthlySalary, 'Salário mensal inválido.'),
    summaryVisibleMonthCount:
      visibleMonthCount === undefined
        ? 12
        : validateVisibleMonthCount(visibleMonthCount),
    windowStartMonth:
      value.windowStartMonth === undefined
        ? defaults.windowStartMonth
        : validateMonth(value.windowStartMonth),
    windowStartYear:
      value.windowStartYear === undefined
        ? defaults.windowStartYear
        : validateNumber(value.windowStartYear, 'Ano da janela inválido.'),
  };
}

function validateCategories(value: unknown): Category[] {
  if (!Array.isArray(value)) {
    throw new BackupValidationError('Categorias do backup inválidas.');
  }

  return value.map((category) => {
    if (!isRecord(category))
      throw new BackupValidationError('Categoria do backup inválida.');

    return {
      color: typeof category.color === 'string' ? category.color : undefined,
      id: validateString(category.id, 'Categoria sem identificador válido.'),
      installmentEndDate:
        typeof category.installmentEndDate === 'string'
          ? category.installmentEndDate
          : undefined,
      isCreditCard: category.isCreditCard === true ? true : undefined,
      name: validateString(category.name, 'Categoria sem nome válido.'),
      propagation:
        category.propagation === undefined
          ? 'zero'
          : validateCategoryPropagation(category.propagation),
      sortOrder: validateNumber(category.sortOrder, 'Ordem da categoria inválida.'),
    };
  });
}

function validateAccountItems(value: unknown, categoryIds: Set<string>): AccountItem[] {
  if (!Array.isArray(value))
    throw new BackupValidationError('Contas do backup inválidas.');

  return value.map((account) => {
    if (!isRecord(account))
      throw new BackupValidationError('Conta do backup inválida.');
    const categoryId = validateString(
      account.categoryId,
      'Conta com categoria inválida.',
    );
    if (!categoryIds.has(categoryId)) {
      throw new BackupValidationError('Conta aponta para categoria inexistente.');
    }

    return {
      categoryId,
      dueDay: validateNumber(account.dueDay, 'Vencimento da conta inválido.'),
      id: validateString(account.id, 'Conta sem identificador válido.'),
      name: validateString(account.name, 'Conta sem nome válido.'),
      sortOrder: validateNumber(account.sortOrder, 'Ordem da conta inválida.'),
    };
  });
}

function validateMonthlyValues(
  value: unknown,
  accountItemIds: Set<string>,
): MonthlyValue[] {
  if (!Array.isArray(value)) {
    throw new BackupValidationError('Valores mensais do backup inválidos.');
  }

  return value.map((monthlyValue) => {
    if (!isRecord(monthlyValue)) {
      throw new BackupValidationError('Valor mensal do backup inválido.');
    }
    const accountItemId = validateString(
      monthlyValue.accountItemId,
      'Valor mensal com conta inválida.',
    );
    if (!accountItemIds.has(accountItemId)) {
      throw new BackupValidationError('Valor mensal aponta para conta inexistente.');
    }

    return {
      accountItemId,
      amount: validateNumber(monthlyValue.amount, 'Valor mensal inválido.'),
      month: validateMonth(monthlyValue.month),
      year: validateNumber(monthlyValue.year, 'Ano do valor mensal inválido.'),
    };
  });
}

function validatePaymentStatuses(
  value: unknown,
  accountItemIds: Set<string>,
): MonthlyPaymentStatus[] {
  if (!Array.isArray(value))
    throw new BackupValidationError('Pagamentos do backup inválidos.');

  return value.map((paymentStatus) => {
    if (!isRecord(paymentStatus)) {
      throw new BackupValidationError('Pagamento do backup inválido.');
    }
    const accountItemId = validateString(
      paymentStatus.accountItemId,
      'Pagamento com conta inválida.',
    );
    if (!accountItemIds.has(accountItemId)) {
      throw new BackupValidationError('Pagamento aponta para conta inexistente.');
    }
    if (typeof paymentStatus.isPaid !== 'boolean') {
      throw new BackupValidationError('Status de pagamento inválido.');
    }

    return {
      accountItemId,
      isPaid: paymentStatus.isPaid,
      isReviewed: paymentStatus.isReviewed === true ? true : undefined,
      month: validateMonth(paymentStatus.month),
      year: validateNumber(paymentStatus.year, 'Ano do pagamento inválido.'),
    };
  });
}

function validateSubscriptions(value: unknown): Subscription[] {
  if (value === undefined || value === null) return [];
  if (!Array.isArray(value)) {
    throw new BackupValidationError('Assinaturas do backup inválidas.');
  }

  return value.map((subscription) => {
    if (!isRecord(subscription)) {
      throw new BackupValidationError('Assinatura do backup inválida.');
    }
    const amount = validateNumber(subscription.amount, 'Valor da assinatura inválido.');
    if (amount < 0) {
      throw new BackupValidationError('Valor da assinatura inválido.');
    }

    return {
      amount,
      color: typeof subscription.color === 'string' ? subscription.color : undefined,
      id: validateString(subscription.id, 'Assinatura sem identificador válido.'),
      name: validateString(subscription.name, 'Assinatura sem nome válido.'),
      tag: typeof subscription.tag === 'string' ? subscription.tag : undefined,
    };
  });
}

function validateMonthHistory(value: unknown): MonthHistoryEntry[] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((entry) => {
    if (!isRecord(entry)) return [];
    const month = entry.month;
    const year = entry.year;
    const totalIncome = entry.totalIncome;
    const totalExpenses = entry.totalExpenses;

    if (
      typeof month !== 'number' ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12 ||
      typeof year !== 'number' ||
      typeof totalIncome !== 'number' ||
      typeof totalExpenses !== 'number'
    ) {
      return [];
    }

    return [
      {
        accounts: normalizeHistoryAccounts(entry.accounts),
        categories: normalizeHistoryCategories(entry.categories),
        month: month as MonthNumber,
        totalExpenses,
        totalIncome,
        year,
      },
    ];
  });
}

function normalizeHistoryCategories(value: unknown): MonthHistoryEntry['categories'] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((category) => {
    if (
      !isRecord(category) ||
      typeof category.id !== 'string' ||
      typeof category.name !== 'string' ||
      typeof category.total !== 'number'
    ) {
      return [];
    }

    return [
      {
        color: typeof category.color === 'string' ? category.color : undefined,
        id: category.id,
        name: category.name,
        sortOrder:
          typeof category.sortOrder === 'number' ? category.sortOrder : undefined,
        total: category.total,
      },
    ];
  });
}

function normalizeHistoryAccounts(value: unknown): MonthHistoryEntry['accounts'] {
  if (!Array.isArray(value)) return [];

  return value.flatMap((account) => {
    if (
      !isRecord(account) ||
      typeof account.id !== 'string' ||
      typeof account.name !== 'string' ||
      typeof account.categoryId !== 'string' ||
      typeof account.amount !== 'number'
    ) {
      return [];
    }

    return [
      {
        amount: account.amount,
        categoryId: account.categoryId,
        dueDay: typeof account.dueDay === 'number' ? account.dueDay : undefined,
        id: account.id,
        name: account.name,
      },
    ];
  });
}

function validateCategoryPropagation(value: unknown): CategoryPropagation {
  if (value === 'fixed' || value === 'zero' || value === 'installment') return value;
  throw new BackupValidationError('Propagação da categoria inválida.');
}

function validateString(value: unknown, message: string): string {
  if (typeof value !== 'string' || !value.trim())
    throw new BackupValidationError(message);
  return value;
}

function validateNumber(value: unknown, message: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new BackupValidationError(message);
  }
  return value;
}

function validatePercent(value: unknown, message: string): number {
  const numericValue = validateNumber(value, message);
  if (numericValue < 0 || numericValue > 100) throw new BackupValidationError(message);
  return numericValue;
}

function validateVisibleMonthCount(value: unknown): number {
  const numericValue = validateNumber(value, 'Meses de visualização inválido.');
  if (!Number.isInteger(numericValue) || numericValue < 1 || numericValue > 12) {
    throw new BackupValidationError('Meses de visualização inválido.');
  }
  return numericValue;
}

function validateMonth(value: unknown): MonthNumber {
  const numericValue = validateNumber(value, 'Mês do backup inválido.');
  if (!Number.isInteger(numericValue) || numericValue < 1 || numericValue > 12) {
    throw new BackupValidationError('Mês do backup inválido.');
  }
  return numericValue as MonthNumber;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
