'use client';

import { useState } from 'react';
import { currencyFormatter } from '@/domain/formatters';
import {
  addAccount,
  addCategory,
  addSubscription,
  deleteAccount,
  deleteCategory,
  deleteSubscription,
} from '@/domain/registrations';
import { sortAccountItems, sortCategories } from '@/domain/sorting';
import type { FinanceState } from '@/domain/types';

type RegistrationsScreenProps = {
  onStateChange: (
    updater: (currentState: FinanceState) => FinanceState,
  ) => Promise<void>;
  state: FinanceState;
};

export function RegistrationsScreen({
  onStateChange,
  state,
}: RegistrationsScreenProps) {
  const [categoryName, setCategoryName] = useState('');
  const [accountName, setAccountName] = useState('');
  const [accountCategoryId, setAccountCategoryId] = useState(
    state.categories[0]?.id ?? '',
  );
  const [accountDueDay, setAccountDueDay] = useState('1');
  const [subscriptionName, setSubscriptionName] = useState('');
  const [subscriptionAmount, setSubscriptionAmount] = useState('');
  const [subscriptionTag, setSubscriptionTag] = useState('');

  function createCategory() {
    const name = categoryName.trim();
    if (!name) return;
    void onStateChange((current) =>
      addCategory(current, { id: crypto.randomUUID(), name }),
    );
    setCategoryName('');
  }

  function createAccount() {
    const name = accountName.trim();
    const dueDay = Number(accountDueDay);
    if (
      !name ||
      !accountCategoryId ||
      !Number.isInteger(dueDay) ||
      dueDay < 1 ||
      dueDay > 31
    )
      return;
    void onStateChange((current) =>
      addAccount(current, {
        categoryId: accountCategoryId,
        dueDay,
        id: crypto.randomUUID(),
        name,
      }),
    );
    setAccountName('');
  }

  function createSubscription() {
    const name = subscriptionName.trim();
    const amount = Number(subscriptionAmount.replace(',', '.'));
    if (!name || !Number.isFinite(amount) || amount <= 0) return;
    void onStateChange((current) =>
      addSubscription(current, {
        amount,
        id: crypto.randomUUID(),
        name,
        tag: subscriptionTag.trim() || undefined,
      }),
    );
    setSubscriptionAmount('');
    setSubscriptionName('');
    setSubscriptionTag('');
  }

  return (
    <div className="workspace-main registrations-main">
      <div className="summary-heading">
        <h1>Cadastros</h1>
        <p>Categorias, contas e assinaturas</p>
      </div>
      <section className="summary-panel registration-section">
        <h2>Categorias</h2>
        <div className="registration-form">
          <input
            aria-label="Nome da categoria"
            onChange={(event) => setCategoryName(event.target.value)}
            value={categoryName}
          />
          <button onClick={createCategory} type="button">
            Adicionar categoria
          </button>
        </div>
        <ul>
          {sortCategories(state.categories).map((category) => (
            <li key={category.id}>
              <span>{category.name}</span>
              <button
                onClick={() =>
                  void onStateChange((current) => deleteCategory(current, category.id))
                }
                type="button"
              >
                Excluir {category.name}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="summary-panel registration-section">
        <h2>Contas</h2>
        <div className="registration-form">
          <input
            aria-label="Nome da conta"
            onChange={(event) => setAccountName(event.target.value)}
            value={accountName}
          />
          <select
            aria-label="Categoria da conta"
            onChange={(event) => setAccountCategoryId(event.target.value)}
            value={accountCategoryId}
          >
            {state.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <input
            aria-label="Dia de vencimento"
            max="31"
            min="1"
            onChange={(event) => setAccountDueDay(event.target.value)}
            type="number"
            value={accountDueDay}
          />
          <button onClick={createAccount} type="button">
            Adicionar conta
          </button>
        </div>
        <ul>
          {sortAccountItems(state.accountItems, state.categories).map((account) => (
            <li key={account.id}>
              <span>
                {account.name} · dia {account.dueDay}
              </span>
              <button
                onClick={() =>
                  void onStateChange((current) => deleteAccount(current, account.id))
                }
                type="button"
              >
                Excluir {account.name}
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="summary-panel registration-section">
        <h2>Assinaturas</h2>
        <div className="registration-form">
          <input
            aria-label="Nome da assinatura"
            onChange={(event) => setSubscriptionName(event.target.value)}
            value={subscriptionName}
          />
          <input
            aria-label="Valor da assinatura"
            inputMode="decimal"
            onChange={(event) => setSubscriptionAmount(event.target.value)}
            value={subscriptionAmount}
          />
          <input
            aria-label="Grupo da assinatura"
            onChange={(event) => setSubscriptionTag(event.target.value)}
            value={subscriptionTag}
          />
          <button onClick={createSubscription} type="button">
            Adicionar assinatura
          </button>
        </div>
        <ul>
          {state.subscriptions.map((subscription) => (
            <li key={subscription.id}>
              <span>
                {subscription.name} · {currencyFormatter.format(subscription.amount)}
              </span>
              <button
                onClick={() =>
                  void onStateChange((current) =>
                    deleteSubscription(current, subscription.id),
                  )
                }
                type="button"
              >
                Excluir {subscription.name}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
