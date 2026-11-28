'use client';

import { type CSSProperties, useState } from 'react';
import { toggleAccountPayment, toggleAccountReview } from '@/domain/calculations';
import {
  formatEditableAmount,
  formatMonthLabel,
  maskCurrency,
  parseEditableAmount,
  percentageFormatter,
} from '@/domain/formatters';
import { setMonthlyValueAmount } from '@/domain/monthly-values';
import {
  applyCardPurchase,
  applyExtraIncomePurchase,
  type PurchaseEntry,
  subtractExtraBalance,
} from '@/domain/purchase';
import { addAccount } from '@/domain/registrations';
import { buildSummaryData } from '@/domain/summary-data';
import type { FinanceState } from '@/domain/types';
import { ChartsScreen } from './charts-screen';
import { PaymentsScreen } from './payments-screen';
import { PlanningScreen } from './planning-screen';
import { QuickPurchasePanel } from './quick-purchase-panel';
import { RegistrationsScreen } from './registrations-screen';
import { SettingsScreen } from './settings-screen';

type WorkspaceShellProps = {
  lastExportedAt?: string;
  onBackup: () => void | Promise<void>;
  onImportAgain: () => void;
  onReset: () => Promise<void>;
  onStateChange: (
    updater: (currentState: FinanceState) => FinanceState,
  ) => Promise<void>;
  state: FinanceState;
};

export function WorkspaceShell({
  lastExportedAt,
  onBackup,
  onImportAgain,
  onReset,
  onStateChange,
  state,
}: WorkspaceShellProps) {
  const [activeView, setActiveView] = useState<
    'summary' | 'charts' | 'planning' | 'registrations' | 'settings' | 'payments'
  >('summary');
  const [valuesHidden, setValuesHidden] = useState(false);
  const [extraIncome, setExtraIncome] = useState(
    formatEditableAmount(state.settings.currentMonthExtraBalance),
  );
  const summary = buildSummaryData(state);
  const categoryNames = new Map(
    state.categories.map((category) => [category.id, category.name]),
  );
  const maximumExpense = Math.max(
    ...summary.expenseData.map((month) => month.value),
    1,
  );
  const maximumCategory = Math.max(
    ...summary.categoryData.map((category) => category.value),
    1,
  );
  const formatCurrency = (value: number) => maskCurrency(value, valuesHidden);

  function togglePayment(accountItemId: string) {
    return onStateChange((currentState) => ({
      ...currentState,
      paymentStatuses: toggleAccountPayment(
        currentState.paymentStatuses,
        accountItemId,
        summary.currentMonth,
      ),
    }));
  }

  function toggleReview(accountItemId: string) {
    return onStateChange((currentState) => ({
      ...currentState,
      paymentStatuses: toggleAccountReview(
        currentState.paymentStatuses,
        accountItemId,
        summary.currentMonth,
      ),
    }));
  }

  function updateCurrentMonthAmount(accountItemId: string, amount: number) {
    return onStateChange((currentState) => ({
      ...currentState,
      monthlyValues: setMonthlyValueAmount(
        currentState.monthlyValues,
        accountItemId,
        summary.currentMonth,
        amount,
      ),
    }));
  }

  function createCurrentMonthAccount(account: {
    amount: number;
    categoryId: string;
    dueDay: number;
    name: string;
  }) {
    const id = crypto.randomUUID();
    return onStateChange((currentState) => {
      const nextState = addAccount(currentState, { ...account, id });
      return {
        ...nextState,
        monthlyValues: setMonthlyValueAmount(
          nextState.monthlyValues,
          id,
          summary.currentMonth,
          account.amount,
        ),
      };
    });
  }

  function saveExtraIncome() {
    const amount = parseEditableAmount(extraIncome);
    if (amount === null) return;
    void onStateChange((currentState) => ({
      ...currentState,
      settings: { ...currentState.settings, currentMonthExtraBalance: amount },
    }));
  }

  function addCardPurchase(accountItemId: string, entries: PurchaseEntry[]) {
    void onStateChange((currentState) =>
      applyCardPurchase(currentState, accountItemId, entries),
    );
  }

  function addExtraIncomePurchase(amount: number) {
    void onStateChange((currentState) =>
      applyExtraIncomePurchase(currentState, amount),
    );
    setExtraIncome(
      formatEditableAmount(
        subtractExtraBalance(state.settings.currentMonthExtraBalance, amount),
      ),
    );
  }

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
          <button
            aria-current={activeView === 'summary' ? 'page' : undefined}
            onClick={() => setActiveView('summary')}
            type="button"
          >
            Resumo
          </button>
          <button
            aria-current={activeView === 'charts' ? 'page' : undefined}
            onClick={() => setActiveView('charts')}
            type="button"
          >
            Gráficos
          </button>
          <button
            aria-current={activeView === 'planning' ? 'page' : undefined}
            onClick={() => setActiveView('planning')}
            type="button"
          >
            Planejar
          </button>
          <button
            aria-current={activeView === 'registrations' ? 'page' : undefined}
            onClick={() => setActiveView('registrations')}
            type="button"
          >
            Cadastros
          </button>
          <button
            aria-current={activeView === 'settings' ? 'page' : undefined}
            onClick={() => setActiveView('settings')}
            type="button"
          >
            Ajustes
          </button>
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
            <button className="primary" onClick={onBackup} type="button">
              Fazer backup
            </button>
            <button
              aria-label={valuesHidden ? 'Mostrar valores' : 'Ocultar valores'}
              onClick={() => setValuesHidden((current) => !current)}
              type="button"
            >
              {valuesHidden ? 'Mostrar valores' : 'Ocultar valores'}
            </button>
          </div>
        </header>
        {activeView === 'charts' ? (
          <ChartsScreen state={state} valuesHidden={valuesHidden} />
        ) : activeView === 'payments' ? (
          <PaymentsScreen
            onAmountChange={(accountItemId, amount) =>
              void updateCurrentMonthAmount(accountItemId, amount)
            }
            onBack={() => setActiveView('summary')}
            onCreateAccount={createCurrentMonthAccount}
            onTogglePayment={(accountItemId) => void togglePayment(accountItemId)}
            onToggleReview={(accountItemId) => void toggleReview(accountItemId)}
            state={state}
            summary={summary}
            valuesHidden={valuesHidden}
          />
        ) : activeView === 'planning' ? (
          <PlanningScreen
            onStateChange={onStateChange}
            state={state}
            valuesHidden={valuesHidden}
          />
        ) : activeView === 'registrations' ? (
          <RegistrationsScreen onStateChange={onStateChange} state={state} />
        ) : activeView === 'settings' ? (
          <SettingsScreen
            onReset={onReset}
            onStateChange={onStateChange}
            state={state}
          />
        ) : (
          <div className="workspace-main" id="resumo">
            <div className="summary-heading">
              <h1>Resumo</h1>
              <p>
                {formatMonthLabel(
                  summary.currentMonth.year,
                  summary.currentMonth.month,
                )}
              </p>
            </div>
            <dl className="summary-kpis">
              <div>
                <dt>Saldo do mês</dt>
                <dd className={summary.balance < 0 ? 'negative' : 'positive'}>
                  {formatCurrency(summary.balance)}
                </dd>
                <small>
                  Receitas {formatCurrency(summary.availableIncome)} · Despesas{' '}
                  {formatCurrency(summary.totalExpenses)}
                </small>
              </div>
              <div>
                <dt>Comprometimento</dt>
                <dd>
                  {summary.commitment === null
                    ? '—'
                    : percentageFormatter.format(summary.commitment)}
                </dd>
                <small>Despesas em relação às receitas</small>
              </div>
              <div>
                <dt>Pago</dt>
                <dd className="positive">
                  {formatCurrency(summary.paymentSummary.totalPaid)}
                </dd>
                <small>
                  {summary.accounts.filter((account) => account.isPaid).length} de{' '}
                  {summary.accounts.length} contas
                </small>
              </div>
              <div>
                <dt>Pendente</dt>
                <dd className="negative">
                  {formatCurrency(summary.paymentSummary.totalPending)}
                </dd>
                <small>
                  {summary.accounts.filter((account) => !account.isPaid).length} de{' '}
                  {summary.accounts.length} contas
                </small>
              </div>
            </dl>
            <div className="summary-charts">
              <section
                aria-labelledby="salary-allocation-title"
                className="summary-panel"
              >
                <h2 id="salary-allocation-title">Distribuição da renda</h2>
                <dl className="summary-details">
                  <div>
                    <dt>Receita disponível</dt>
                    <dd>{formatCurrency(summary.salaryAllocation.available)}</dd>
                  </div>
                  <div>
                    <dt>Planejado</dt>
                    <dd>{formatCurrency(summary.salaryAllocation.allocated)}</dd>
                  </div>
                  <div>
                    <dt>Livre</dt>
                    <dd
                      className={
                        summary.salaryAllocation.remaining < 0 ? 'negative' : 'positive'
                      }
                    >
                      {formatCurrency(summary.salaryAllocation.remaining)}
                    </dd>
                  </div>
                </dl>
                <p className="summary-note">
                  Meta de comprometimento: {state.settings.commitmentGoal}% ·{' '}
                  {summary.goalStatus
                    ? capitalize(summary.goalStatus)
                    : 'Defina uma meta nos ajustes'}
                </p>
              </section>
              <section aria-labelledby="trend-title" className="summary-panel">
                <h2 id="trend-title">Tendência de gastos</h2>
                {summary.expenseTrend ? (
                  <dl className="summary-details">
                    <div>
                      <dt>Média do histórico</dt>
                      <dd>{formatCurrency(summary.expenseTrend.average)}</dd>
                    </div>
                    <div>
                      <dt>Mês atual</dt>
                      <dd>{formatCurrency(summary.totalExpenses)}</dd>
                    </div>
                    <div>
                      <dt>Comparação</dt>
                      <dd>
                        {summary.expenseTrend.direction === 'estável'
                          ? 'Estável'
                          : `${capitalize(summary.expenseTrend.direction)} da média`}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="empty-chart">
                    O histórico aparecerá aqui após dois meses registrados.
                  </p>
                )}
              </section>
            </div>
            <div className="summary-charts">
              <section aria-labelledby="extra-income-title" className="summary-panel">
                <h2 id="extra-income-title">Renda extra do mês</h2>
                <div className="toolbar">
                  <input
                    aria-label="Renda extra do mês"
                    inputMode="decimal"
                    onChange={(event) => setExtraIncome(event.target.value)}
                    style={{ flex: '0 1 220px' }}
                    value={extraIncome}
                  />
                  <button className="primary" onClick={saveExtraIncome} type="button">
                    Salvar renda extra
                  </button>
                </div>
              </section>
              <QuickPurchasePanel
                onAddCardPurchase={addCardPurchase}
                onAddExtraIncomePurchase={addExtraIncomePurchase}
                state={state}
                valuesHidden={valuesHidden}
              />
            </div>
            <section aria-labelledby="history-title" className="summary-panel">
              <h2 id="history-title">Histórico</h2>
              {state.monthHistory.length === 0 ? (
                <p className="empty-chart">Nenhum mês registrado ainda.</p>
              ) : (
                <ul className="bar-list">
                  {state.monthHistory.map((entry) => {
                    const balance = entry.totalIncome - entry.totalExpenses;
                    const scale = Math.max(entry.totalIncome, entry.totalExpenses, 1);
                    return (
                      <li key={`${entry.year}-${entry.month}`}>
                        <span className="bar-label">
                          {formatMonthLabel(entry.year, entry.month)}
                        </span>
                        <i className="bar-track">
                          <b
                            className="bar-fill"
                            style={{ width: `${(entry.totalExpenses / scale) * 100}%` }}
                          />
                        </i>
                        <strong className={balance < 0 ? 'negative' : 'positive'}>
                          {formatCurrency(balance)}
                        </strong>
                        <small className="bar-detail">
                          Recebido {formatCurrency(entry.totalIncome)} · Gasto{' '}
                          {formatCurrency(entry.totalExpenses)}
                        </small>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
            <div className="summary-charts">
              <section aria-labelledby="projection-title" className="summary-panel">
                <h2 id="projection-title">Projeção dos próximos meses</h2>
                <ul className="projection-chart">
                  {summary.expenseData.map((month) => (
                    <li key={month.key}>
                      <strong>{formatCurrency(month.value)}</strong>
                      <span className="bar-column">
                        <i
                          style={{
                            height: `${Math.max((month.value / maximumExpense) * 100, 3)}%`,
                          }}
                        />
                      </span>
                      <span>{month.label}</span>
                    </li>
                  ))}
                </ul>
              </section>
              <section aria-labelledby="categories-title" className="summary-panel">
                <h2 id="categories-title">Gastos por categoria</h2>
                {summary.categoryData.length === 0 ? (
                  <p className="empty-chart">Nenhum gasto planejado neste mês.</p>
                ) : (
                  <ul className="bar-list">
                    {summary.categoryData.map((category) => (
                      <li key={category.categoryId}>
                        <span
                          className="bar-label dotted"
                          style={{ '--dot': category.color } as CSSProperties}
                        >
                          {category.label}
                        </span>
                        <i className="bar-track">
                          <b
                            className="bar-fill"
                            style={{
                              background: category.color,
                              width: `${(category.value / maximumCategory) * 100}%`,
                            }}
                          />
                        </i>
                        <strong>{formatCurrency(category.value)}</strong>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
            <section
              aria-labelledby="accounts-title"
              className="summary-panel accounts-panel"
            >
              <div className="panel-heading">
                <h2 id="accounts-title">Contas do mês</h2>
                <span>{summary.accounts.length} contas</span>
                <button
                  className="primary"
                  onClick={() => setActiveView('payments')}
                  type="button"
                >
                  Ver pagamentos
                </button>
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Descrição</th>
                      <th scope="col">Categoria</th>
                      <th scope="col">Vencimento</th>
                      <th scope="col">Valor</th>
                      <th scope="col">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.accounts.map((account) => (
                      <tr key={account.id}>
                        <td>{account.name}</td>
                        <td>
                          {categoryNames.get(account.categoryId) ?? 'Sem categoria'}
                        </td>
                        <td>Dia {account.dueDay}</td>
                        <td>{formatCurrency(account.amount)}</td>
                        <td>
                          <button
                            aria-label={`${account.isPaid ? 'Marcar' : 'Marcar'} ${account.name} como ${account.isPaid ? 'pendente' : 'pago'}`}
                            className={
                              account.isPaid
                                ? 'payment-status paid'
                                : 'payment-status pending'
                            }
                            onClick={() => togglePayment(account.id)}
                            type="button"
                          >
                            {account.isPaid ? 'Pago' : 'Pendente'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}
      </section>
    </main>
  );
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
