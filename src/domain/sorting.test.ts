import { expect, test } from 'vitest';
import {
  sortAccountItems,
  sortAccountItemsByDueDay,
  sortCategories,
  suggestNextCategorySortOrder,
} from './sorting';
import type { AccountItem, Category } from './types';

const categories: Category[] = [
  { id: 'home', name: 'Casa', propagation: 'fixed', sortOrder: 2 },
  { id: 'card', name: 'Cartões', propagation: 'zero', sortOrder: 1 },
];
const accounts: AccountItem[] = [
  { categoryId: 'home', dueDay: 20, id: 'rent', name: 'Aluguel', sortOrder: 1 },
  { categoryId: 'card', dueDay: 8, id: 'bank', name: 'Banco', sortOrder: 2 },
  { categoryId: 'card', dueDay: 8, id: 'cash', name: 'Cartão', sortOrder: 3 },
];

test('orders categories and accounts using the mobile ordering rules', () => {
  expect(sortCategories(categories).map((category) => category.id)).toEqual([
    'card',
    'home',
  ]);
  expect(sortAccountItems(accounts, categories).map((account) => account.id)).toEqual([
    'bank',
    'cash',
    'rent',
  ]);
  expect(sortAccountItemsByDueDay(accounts).map((account) => account.id)).toEqual([
    'bank',
    'cash',
    'rent',
  ]);
  expect(suggestNextCategorySortOrder(categories)).toBe(3);
});
