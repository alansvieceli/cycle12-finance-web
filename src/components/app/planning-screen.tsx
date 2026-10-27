import { useState } from 'react';
import { createProjectionMonths, getMonthlyValueAmount } from '@/domain/calculations';
import {
  formatEditableAmount,
  formatMonthLabel,
  maskCurrency,
} from '@/domain/formatters';
import { parseMonthlyValueList } from '@/domain/monthly-value-list';
import { adjustMonthlyValue, setMonthlyValueAmount } from '@/domain/monthly-values';
import { sortAccountItems } from '@/domain/sorting';
import type { FinanceState } from '@/domain/types';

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
  const [adjustment, setAdjustment] = useState('');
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

  function updateValue(month: (typeof months)[number], value: string) {
    const amount = parseAmount(value);
    if (!account || amount === null) return;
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
    const amount = parseAmount(adjustment);
    const count = Number(installments);
    if (!account || amount === null || amount <= 0 || !Number.isInteger(count)) return;
    void onStateChange((current) => ({
      ...current,
      monthlyValues: adjustMonthlyValue(
        current.monthlyValues,
        account.id,
        months[0],
        amount,
        operation,
        count,
      ),
    }));
    setAdjustment('');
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
            <input
              aria-label="Valor do ajuste"
              inputMode="decimal"
              onChange={(event) => setAdjustment(event.target.value)}
              placeholder="Valor do ajuste"
              value={adjustment}
            />
            <input
              aria-label="Parcelas"
              min="1"
              max="12"
              onChange={(event) => setInstallments(event.target.value)}
              type="number"
              value={installments}
            />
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
              return (
                <label className="field" key={month.key}>
                  {formatMonthLabel(month.year, month.month)}
                  <input
                    aria-label={`Valor de ${formatMonthLabel(month.year, month.month)}`}
                    defaultValue={formatEditableAmount(amount)}
                    inputMode="decimal"
                    key={`${month.key}-${amount}`}
                    onBlur={(event) => updateValue(month, event.target.value)}
                    type="text"
                  />
                  <small>{maskCurrency(amount, valuesHidden)}</small>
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

function parseAmount(value: string): number | null {
  const normalized = value.trim().replaceAll('.', '').replace(',', '.');
  if (!normalized) return 0;
  const amount = Number(normalized);
  return Number.isFinite(amount) && amount >= 0 ? amount : null;
}
