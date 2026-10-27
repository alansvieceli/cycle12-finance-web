'use client';

import { useEffect, useState } from 'react';
import type { FinanceState } from '@/domain/types';
import {
  clearWorkingCopy,
  loadWorkingCopy,
  saveWorkingCopy,
} from '@/storage/working-copy';

export function useFinanceWorkspace() {
  const [isHydrated, setIsHydrated] = useState(false);
  const [lastExportedAt, setLastExportedAt] = useState<string>();
  const [state, setState] = useState<FinanceState>();

  useEffect(() => {
    let isMounted = true;

    void loadWorkingCopy()
      .then((workingCopy) => {
        if (!isMounted) return;

        setLastExportedAt(workingCopy?.lastExportedAt);
        setState(workingCopy?.state);
      })
      .finally(() => {
        if (isMounted) setIsHydrated(true);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function importState(nextState: FinanceState) {
    await saveWorkingCopy({ state: nextState, updatedAt: new Date().toISOString() });
    setLastExportedAt(undefined);
    setState(nextState);
  }

  async function markExported(exportedAt: string) {
    if (!state) return;

    await saveWorkingCopy({
      lastExportedAt: exportedAt,
      state,
      updatedAt: new Date().toISOString(),
    });
    setLastExportedAt(exportedAt);
  }

  async function updateState(updater: (currentState: FinanceState) => FinanceState) {
    if (!state) return;

    const nextState = updater(state);
    await saveWorkingCopy({ state: nextState, updatedAt: new Date().toISOString() });
    setLastExportedAt(undefined);
    setState(nextState);
  }

  async function clearState() {
    await clearWorkingCopy();
    setLastExportedAt(undefined);
    setState(undefined);
  }

  return {
    clearState,
    importState,
    isHydrated,
    lastExportedAt,
    markExported,
    state,
    updateState,
  };
}
