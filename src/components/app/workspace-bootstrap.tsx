'use client';

import { useState } from 'react';
import { createBackupContent, parseAndValidateBackupContent } from '@/domain/backup';
import { calculateSha256 } from '@/domain/backup-crypto';
import { useFinanceWorkspace } from '@/hooks/use-finance-workspace';
import { WorkspaceShell } from './workspace-shell';

export function WorkspaceBootstrap() {
  const [selectedFileName, setSelectedFileName] = useState<string>();
  const [feedback, setFeedback] = useState<string>();
  const {
    clearState,
    importState,
    lastExportedAt,
    markExported,
    state: workspaceState,
    updateState,
  } = useFinanceWorkspace();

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

  async function handleBackup() {
    if (!workspaceState) return;

    const exportedAt = new Date().toISOString();
    const content = await createBackupContent(
      workspaceState,
      calculateSha256,
      exportedAt,
    );
    const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
    const link = document.createElement('a');
    link.download = `cycle12-finance-backup-${exportedAt.slice(0, 10)}.c12f`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    await markExported(exportedAt);
  }

  if (workspaceState) {
    return (
      <WorkspaceShell
        lastExportedAt={lastExportedAt}
        onBackup={handleBackup}
        onImportAgain={clearState}
        onStateChange={updateState}
        state={workspaceState}
      />
    );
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
