import type { AccountItem, Category } from './types';

export function sortCategories(categories: Category[]) {
  return categories.slice().sort(compareCategoryValues);
}

export function sortAccountItems(accountItems: AccountItem[], categories: Category[]) {
  const categoryById = new Map(categories.map((category) => [category.id, category]));
  return accountItems.slice().sort((first, second) => {
    const categoryComparison = compareCategoryValues(
      categoryById.get(first.categoryId),
      categoryById.get(second.categoryId),
    );
    return (
      categoryComparison ||
      compareDueDay(first.dueDay, second.dueDay) ||
      first.name.localeCompare(second.name, 'pt-BR')
    );
  });
}

export function sortAccountItemsByDueDay(accountItems: AccountItem[]) {
  return accountItems
    .slice()
    .sort(
      (first, second) =>
        compareDueDay(first.dueDay, second.dueDay) ||
        first.name.localeCompare(second.name, 'pt-BR'),
    );
}

export function suggestNextCategorySortOrder(categories: Category[]) {
  const used = new Set(categories.map((category) => category.sortOrder));
  let next = 1;
  while (used.has(next)) next += 1;
  return next;
}

function compareCategoryValues(first?: Category, second?: Category) {
  return (
    compareSortOrder(first?.sortOrder, second?.sortOrder) ||
    (first?.name ?? '').localeCompare(second?.name ?? '', 'pt-BR')
  );
}
function compareSortOrder(first: unknown, second: unknown) {
  return safeNumber(first) - safeNumber(second);
}
function compareDueDay(first: unknown, second: unknown) {
  return safeNumber(first) - safeNumber(second);
}
function safeNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}
