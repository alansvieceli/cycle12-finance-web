import { useState } from 'react';
import { createProjectionMonths, getMonthlyValueAmount } from '@/domain/calculations';
import {
  formatEditableAmount,
  formatMonthLabel,
  maskCurrency,
} from '@/domain/formatters';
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
  const months = createProjectionMonths(
    new Date(state.settings.windowStartYear, state.settings.windowStartMonth - 1, 1),
    12,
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
          <label>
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
          <div className="registration-form">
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
            <button onClick={() => applyAdjustment('add')} type="button">
              Adicionar ajuste
            </button>
            <button onClick={() => applyAdjustment('subtract')} type="button">
              Subtrair ajuste
            </button>
          </div>
          <div className="planning-grid">
            {months.map((month) => {
              const amount = getMonthlyValueAmount(
                state.monthlyValues,
                accountId,
                month,
              );
              return (
                <label key={month.key}>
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
