import type { FinanceState } from '@/domain/types';

type WorkspaceShellProps = {
  lastExportedAt?: string;
  onBackup: () => void | Promise<void>;
  onImportAgain: () => void;
  state: FinanceState;
};

export function WorkspaceShell({
  lastExportedAt,
  onBackup,
  onImportAgain,
  state,
}: WorkspaceShellProps) {
  return (
    <main className="workspace-app">
      <aside className="workspace-sidebar">
        <div className="workspace-brand">
          <span aria-hidden="true" className="brand-mark">
            12
          </span>
          <span>Cycle12 Finance Web</span>
        </div>
        <nav aria-label="Navegação principal" className="workspace-nav">
          <a aria-current="page" href="#resumo">
            Resumo
          </a>
          <span aria-disabled="true">Gráficos</span>
          <span aria-disabled="true">Planejar</span>
          <span aria-disabled="true">Cadastros</span>
          <span aria-disabled="true">Ajustes</span>
        </nav>
      </aside>
      <section className="workspace-content">
        <header className="workspace-topbar">
          <p className="dirty-status">
            {lastExportedAt ? 'Backup exportado' : 'Alterações não exportadas'}
          </p>
          <div className="workspace-actions">
            <button onClick={onImportAgain} type="button">
              Importar
            </button>
            <button onClick={onBackup} type="button">
              Fazer backup
            </button>
          </div>
        </header>
        <div className="workspace-main" id="resumo">
          <p className="eyebrow">Cycle12 Finance Web</p>
          <h1>Resumo</h1>
          <p className="intro">
            Backup importado: {state.categories.length} categorias e{' '}
            {state.accountItems.length} contas.
          </p>
          <dl className="workspace-stats">
            <div>
              <dt>Salário mensal</dt>
              <dd>{formatCurrency(state.settings.monthlySalary)}</dd>
            </div>
            <div>
              <dt>Valores planejados</dt>
              <dd>{state.monthlyValues.length}</dd>
            </div>
            <div>
              <dt>Categorias</dt>
              <dd>{state.categories.length}</dd>
            </div>
            <div>
              <dt>Contas</dt>
              <dd>{state.accountItems.length}</dd>
            </div>
          </dl>
        </div>
      </section>
    </main>
  );
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', { currency: 'BRL', style: 'currency' });
}
