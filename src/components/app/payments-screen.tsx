'use client';

import { useState } from 'react';
import { isAccountItemReviewed } from '@/domain/calculations';
import { formatMonthLabel, maskCurrency } from '@/domain/formatters';
import type { SummaryData } from '@/domain/summary-data';
import type { FinanceState } from '@/domain/types';
import { BlurMoneyInput, MoneyInput } from './money-input';

type PaymentsScreenProps = {
  onAmountChange: (accountItemId: string, amount: number) => void;
  onBack: () => void;
  onCreateAccount: (account: {
    amount: number;
    categoryId: string;
    dueDay: number;
    name: string;
  }) => Promise<void>;
  onTogglePayment: (accountItemId: string) => void;
  onToggleReview: (accountItemId: string) => void;
  state: FinanceState;
  summary: SummaryData;
  valuesHidden: boolean;
};

export function PaymentsScreen({
  onAmountChange,
  onBack,
  onCreateAccount,
  onTogglePayment,
  onToggleReview,
  state,
  summary,
  valuesHidden,
}: PaymentsScreenProps) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState(state.categories[0]?.id ?? '');
  const [dueDay, setDueDay] = useState('1');
  const [amount, setAmount] = useState(0);
  const categoryNames = new Map(
    state.categories.map((category) => [category.id, category.name]),
  );

  async function createAccount() {
    const parsedDueDay = Number(dueDay);
    if (
      !name.trim() ||
      !categoryId ||
      !Number.isInteger(parsedDueDay) ||
      parsedDueDay < 1 ||
      parsedDueDay > 31
    )
      return;
    await onCreateAccount({
      amount,
      categoryId,
      dueDay: parsedDueDay,
      name: name.trim(),
    });
    setAmount(0);
    setName('');
  }

  return (
    <div className="workspace-main">
      <div className="summary-heading">
        <h1>Pagamentos</h1>
        <p>{formatMonthLabel(summary.currentMonth.year, summary.currentMonth.month)}</p>
      </div>
      <section aria-labelledby="new-payment-title" className="summary-panel">
        <h2 id="new-payment-title">Nova conta neste mês</h2>
        <div className="toolbar">
          <label className="field">
            Nome
            <input
              aria-label="Nome da nova conta"
              onChange={(event) => setName(event.target.value)}
              value={name}
            />
          </label>
          <label className="field">
            Categoria
            <select
              aria-label="Categoria da nova conta"
              onChange={(event) => setCategoryId(event.target.value)}
              value={categoryId}
            >
              {state.categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field field-narrow">
            Vencimento
            <input
              aria-label="Vencimento da nova conta"
              max="31"
              min="1"
              onChange={(event) => setDueDay(event.target.value)}
              type="number"
              value={dueDay}
            />
          </label>
          <label className="field">
            Valor
            <MoneyInput
              label="Valor da nova conta"
              onChange={setAmount}
              value={amount}
            />
          </label>
          <button className="primary" onClick={createAccount} type="button">
            Adicionar conta com valor
          </button>
        </div>
      </section>
      <section
        aria-labelledby="payment-list-title"
        className="summary-panel accounts-panel"
      >
        <div className="panel-heading">
          <h2 id="payment-list-title">Contas do mês</h2>
          <button aria-label="Voltar ao resumo" onClick={onBack} type="button">
            Voltar ao resumo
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
                <th scope="col">Pagamento</th>
                <th scope="col">Revisão</th>
              </tr>
            </thead>
            <tbody>
              {summary.accounts.map((account) => {
                const isReviewed = isAccountItemReviewed(
                  state.paymentStatuses,
                  account.id,
                  summary.currentMonth,
                );

                return (
                  <tr key={account.id}>
                    <td>{account.name}</td>
                    <td>{categoryNames.get(account.categoryId) ?? 'Sem categoria'}</td>
                    <td>Dia {account.dueDay}</td>
                    <td>
                      {valuesHidden ? (
                        maskCurrency(account.amount, true)
                      ) : (
                        <BlurMoneyInput
                          label={`Valor de ${account.name}`}
                          onCommit={(amount) => onAmountChange(account.id, amount)}
                          value={account.amount}
                        />
                      )}
                    </td>
                    <td>
                      <button
                        aria-label={`Marcar ${account.name} como ${account.isPaid ? 'pendente' : 'pago'}`}
                        className={
                          account.isPaid
                            ? 'payment-status paid'
                            : 'payment-status pending'
                        }
                        onClick={() => onTogglePayment(account.id)}
                        type="button"
                      >
                        {account.isPaid ? 'Pago' : 'Pendente'}
                      </button>
                    </td>
                    <td>
                      <button
                        aria-label={`Marcar ${account.name} como ${isReviewed ? 'não revisado' : 'revisado'}`}
                        onClick={() => onToggleReview(account.id)}
                        type="button"
                      >
                        {isReviewed ? 'Revisado' : 'Não revisado'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
