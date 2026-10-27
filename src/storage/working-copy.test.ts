import 'fake-indexeddb/auto';

import { beforeEach, expect, test } from 'vitest';
import { emptyFinanceState } from '@/domain/types';
import { clearWorkingCopy, loadWorkingCopy, saveWorkingCopy } from './working-copy';

beforeEach(async () => {
  await clearWorkingCopy();
});

test('returns null before a backup is imported', async () => {
  await expect(loadWorkingCopy()).resolves.toBeNull();
});

test('persists the normalized finance state and dirty export status', async () => {
  const workingCopy = {
    lastExportedAt: undefined,
    state: {
      ...emptyFinanceState,
      settings: { ...emptyFinanceState.settings, monthlySalary: 5000 },
    },
    updatedAt: '2026-10-27T12:00:00.000Z',
  };

  await saveWorkingCopy(workingCopy);

  await expect(loadWorkingCopy()).resolves.toEqual(workingCopy);
});
