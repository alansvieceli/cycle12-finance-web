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
  const [state, setState] = useState<FinanceState>();

  useEffect(() => {
    let isMounted = true;

    void loadWorkingCopy()
      .then((workingCopy) => {
        if (isMounted) setState(workingCopy?.state);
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
    setState(nextState);
  }

  async function clearState() {
    await clearWorkingCopy();
    setState(undefined);
  }

  return { clearState, importState, isHydrated, state };
}
