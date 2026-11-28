export type MonthNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type CategoryPropagation = 'fixed' | 'zero' | 'installment';

export type FinanceSettings = {
  monthlySalary: number;
  currentMonthExtraBalance: number;
  summaryVisibleMonthCount: number;
  commitmentWarningThreshold: number;
  commitmentDangerThreshold: number;
  commitmentGoal: number;
  windowStartYear: number;
  windowStartMonth: MonthNumber;
};

export type Category = {
  id: string;
  name: string;
  sortOrder: number;
  propagation: CategoryPropagation;
  installmentEndDate?: string;
  color?: string;
  isCreditCard?: boolean;
};

export type AccountItem = {
  id: string;
  categoryId: string;
  name: string;
  dueDay: number;
  sortOrder: number;
};

export type Subscription = {
  id: string;
  name: string;
  amount: number;
  tag?: string;
  color?: string;
};

export type MonthlyValue = {
  accountItemId: string;
  month: MonthNumber;
  year: number;
  amount: number;
};

export type MonthlyPaymentStatus = {
  accountItemId: string;
  month: MonthNumber;
  year: number;
  isPaid: boolean;
  isReviewed?: boolean;
};

export type MonthHistoryEntry = {
  month: MonthNumber;
  year: number;
  totalIncome: number;
  totalExpenses: number;
  categories: {
    id: string;
    name: string;
    color?: string;
    sortOrder?: number;
    total: number;
  }[];
  accounts: {
    id: string;
    name: string;
    categoryId: string;
    dueDay?: number;
    amount: number;
  }[];
  subscriptionsTotal?: number;
  subscriptions?: { id: string; name: string; amount: number; tag?: string }[];
};

export type FinanceState = {
  settings: FinanceSettings;
  categories: Category[];
  accountItems: AccountItem[];
  subscriptions: Subscription[];
  monthlyValues: MonthlyValue[];
  paymentStatuses: MonthlyPaymentStatus[];
  monthHistory: MonthHistoryEntry[];
};

export function createDefaultFinanceSettings(date = new Date()): FinanceSettings {
  return {
    commitmentDangerThreshold: 90,
    commitmentGoal: 70,
    commitmentWarningThreshold: 70,
    currentMonthExtraBalance: 0,
    monthlySalary: 0,
    summaryVisibleMonthCount: 12,
    windowStartMonth: (date.getMonth() + 1) as MonthNumber,
    windowStartYear: date.getFullYear(),
  };
}

export const emptyFinanceState: FinanceState = {
  accountItems: [],
  categories: [],
  monthHistory: [],
  monthlyValues: [],
  paymentStatuses: [],
  settings: createDefaultFinanceSettings(),
  subscriptions: [],
};
