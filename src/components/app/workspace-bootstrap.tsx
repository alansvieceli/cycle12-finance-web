'use client';

import { useState } from 'react';
import { parseAndValidateBackupContent } from '@/domain/backup';
import { calculateSha256 } from '@/domain/backup-crypto';
import { useFinanceWorkspace } from '@/hooks/use-finance-workspace';
import { WorkspaceShell } from './workspace-shell';

export function WorkspaceBootstrap() {
  const [selectedFileName, setSelectedFileName] = useState<string>();
  const [feedback, setFeedback] = useState<string>();
  const { clearState, importState, state: workspaceState } = useFinanceWorkspace();

  async function handleFileSelection(file: File | undefined) {
    if (!file) return;

    setSelectedFileName(file.name);
    setFeedback(undefined);

    try {
      const state = await parseAndValidateBackupContent(
        await file.text(),
        calculateSha256,
      );
      await importState(state);
    } catch (error) {
      setFeedback(
        error instanceof Error ? error.message : 'Não foi possível ler o arquivo.',
      );
    }
  }

  if (workspaceState) {
    return <WorkspaceShell onImportAgain={clearState} state={workspaceState} />;
  }

  return (
    <main className="import-page">
      <section className="import-card">
        <div aria-hidden="true" className="brand-mark">
          12
        </div>
        <p className="eyebrow">Cycle12 Finance Web</p>
        <h1>Importar backup</h1>
        <p className="intro">
          Abra um arquivo .c12f do Cycle12 Finance para trabalhar com seus dados neste
          computador.
        </p>
        <label className="file-picker">
          <input
            accept=".c12f"
            className="file-picker-input"
            onChange={(event) => handleFileSelection(event.target.files?.[0])}
            type="file"
          />
          Selecionar arquivo .c12f
        </label>
        {selectedFileName ? (
          <p aria-live="polite" className="selected-file">
            Arquivo selecionado: {selectedFileName}
          </p>
        ) : null}
        {feedback ? (
          <p aria-live="polite" className="import-feedback">
            {feedback}
          </p>
        ) : null}
        <p className="local-note">
          Seus dados ficam somente neste navegador. Exporte um novo backup ao terminar.
        </p>
      </section>
    </main>
  );
}
