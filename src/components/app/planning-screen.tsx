import { useState } from 'react';
import { createProjectionMonths, getMonthlyValueAmount } from '@/domain/calculations';
import { formatMonthLabel, maskCurrency } from '@/domain/formatters';
import { parseMonthlyValueList } from '@/domain/monthly-value-list';
import { adjustMonthlyValue, setMonthlyValueAmount } from '@/domain/monthly-values';
import { sortAccountItems } from '@/domain/sorting';
import type { FinanceState } from '@/domain/types';
import { BlurMoneyInput, MoneyInput } from './money-input';

type PlanningScreenProps = {
  onStateChange: (
    updater: (currentState: FinanceState) => FinanceState,
  ) => Promise<void>;
  state: FinanceState;
  valuesHidden: boolean;
};

export function PlanningScreen({
  onStateChange,
  state,
  valuesHidden,
}: PlanningScreenProps) {
  const accounts = sortAccountItems(state.accountItems, state.categories);
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? '');
  const [adjustment, setAdjustment] = useState(0);
  const [installments, setInstallments] = useState('1');
  const [valueList, setValueList] = useState('');
  const [listError, setListError] = useState('');
  const months = createProjectionMonths(
    new Date(state.settings.windowStartYear, state.settings.windowStartMonth - 1, 1),
    12,
  );
  const total = months.reduce(
    (sum, month) => sum + getMonthlyValueAmount(state.monthlyValues, accountId, month),
    0,
  );
  const account = accounts.find((item) => item.id === accountId);

  function updateValue(month: (typeof months)[number], amount: number) {
    if (!account) return;
    void onStateChange((currentState) => ({
      ...currentState,
      monthlyValues: setMonthlyValueAmount(
        currentState.monthlyValues,
        account.id,
        month,
        amount,
      ),
    }));
  }

  function applyAdjustment(operation: 'add' | 'subtract') {
    const count = Number(installments);
    if (!account || adjustment <= 0 || !Number.isInteger(count)) return;
    void onStateChange((current) => ({
      ...current,
      monthlyValues: adjustMonthlyValue(
        current.monthlyValues,
        account.id,
        months[0],
        adjustment,
        operation,
        count,
      ),
    }));
    setAdjustment(0);
  }

  function importValueList() {
    const parsed = parseMonthlyValueList(valueList, months);
    if (!account || !parsed.ok) {
      setListError('Informe uma linha válida para cada valor.');
      return;
    }
    void onStateChange((current) => ({
      ...current,
      monthlyValues: parsed.entries.reduce(
        (values, entry) =>
          setMonthlyValueAmount(values, account.id, entry, entry.amount),
        current.monthlyValues,
      ),
    }));
    setListError('');
    setValueList('');
  }

  return (
    <div className="workspace-main planning-main">
      <div className="summary-heading">
        <h1>Planejar</h1>
        <p>Valores dos próximos 12 meses</p>
      </div>
      {accounts.length === 0 ? (
        <section className="summary-panel">
          <p className="empty-chart">Cadastre uma conta para começar a planejar.</p>
        </section>
      ) : (
        <section className="summary-panel planning-panel">
          <label className="field">
            Conta
            <select
              onChange={(event) => setAccountId(event.target.value)}
              value={accountId}
            >
              {accounts.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <div className="toolbar">
            <label className="field">
              Valor do ajuste
              <MoneyInput
                label="Valor do ajuste"
                onChange={setAdjustment}
                value={adjustment}
              />
            </label>
            <label className="field field-narrow">
              Parcelas
              <input
                min="1"
                max="12"
                onChange={(event) => setInstallments(event.target.value)}
                type="number"
                value={installments}
              />
            </label>
            <button
              className="primary"
              onClick={() => applyAdjustment('add')}
              type="button"
            >
              Adicionar ajuste
            </button>
            <button onClick={() => applyAdjustment('subtract')} type="button">
              Subtrair ajuste
            </button>
          </div>
          <div className="bulk-values">
            <label className="field">
              Lista de valores, um por linha
              <textarea
                aria-label="Lista de valores"
                onChange={(event) => setValueList(event.target.value)}
                value={valueList}
              />
            </label>
            <button className="primary" onClick={importValueList} type="button">
              Importar lista
            </button>
            {listError ? <p aria-live="polite">{listError}</p> : null}
          </div>
          <div className="planning-grid">
            {months.map((month) => {
              const amount = getMonthlyValueAmount(
                state.monthlyValues,
                accountId,
                month,
              );
              const label = formatMonthLabel(month.year, month.month);
              return valuesHidden ? (
                <div className="field" key={month.key}>
                  {label}
                  <span className="masked-amount">{maskCurrency(amount, true)}</span>
                </div>
              ) : (
                <label className="field" key={month.key}>
                  {label}
                  <BlurMoneyInput
                    label={`Valor de ${label}`}
                    onCommit={(value) => updateValue(month, value)}
                    value={amount}
                  />
                </label>
              );
            })}
          </div>
          <p className="planning-total">
            <span>Total dos 12 meses</span>
            <span>{maskCurrency(total, valuesHidden)}</span>
          </p>
        </section>
      )}
    </div>
  );
}
