'use client';

import { useState } from 'react';
import { createBackupContent, parseAndValidateBackupContent } from '@/domain/backup';
import { calculateSha256 } from '@/domain/backup-crypto';
import type { FinanceState } from '@/domain/types';
import { useFinanceWorkspace } from '@/hooks/use-finance-workspace';
import { WorkspaceShell } from './workspace-shell';

export function WorkspaceBootstrap() {
  const [selectedFileName, setSelectedFileName] = useState<string>();
  const [feedback, setFeedback] = useState<string>();
  const [isImporting, setIsImporting] = useState(false);
  const [pendingState, setPendingState] = useState<FinanceState>();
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
      if (workspaceState) {
        setFeedback('Backup validado. Confirme a substituição dos dados atuais.');
        setPendingState(state);
        return;
      }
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

  async function replaceWorkspace() {
    if (!pendingState) return;

    await importState(pendingState);
    setFeedback(undefined);
    setIsImporting(false);
    setPendingState(undefined);
    setSelectedFileName(undefined);
  }

  function openImportDialog() {
    setFeedback(undefined);
    setIsImporting(true);
    setPendingState(undefined);
    setSelectedFileName(undefined);
  }

  function closeImportDialog() {
    setFeedback(undefined);
    setIsImporting(false);
    setPendingState(undefined);
    setSelectedFileName(undefined);
  }

  if (workspaceState) {
    return (
      <>
        <WorkspaceShell
          lastExportedAt={lastExportedAt}
          onBackup={handleBackup}
          onImportAgain={openImportDialog}
          onReset={clearState}
          onStateChange={updateState}
          state={workspaceState}
        />
        {isImporting ? (
          <div className="import-dialog-backdrop">
            <section
              aria-labelledby="replace-backup-title"
              aria-modal="true"
              className="import-dialog"
              role="dialog"
            >
              <h2 id="replace-backup-title">Substituir backup</h2>
              <p>
                Se você confirmar, os dados locais atuais serão substituídos pelo backup
                selecionado.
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
              {selectedFileName ? <p>Arquivo selecionado: {selectedFileName}</p> : null}
              {feedback ? <p aria-live="polite">{feedback}</p> : null}
              <div className="dialog-actions">
                <button onClick={closeImportDialog} type="button">
                  Cancelar
                </button>
                <button
                  disabled={!pendingState}
                  onClick={replaceWorkspace}
                  type="button"
                >
                  Substituir dados atuais
                </button>
              </div>
            </section>
          </div>
        ) : null}
      </>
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
