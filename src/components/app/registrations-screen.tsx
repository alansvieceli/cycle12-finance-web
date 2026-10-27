'use client';

import { useState } from 'react';
import {
  addAccount,
  addCategory,
  addSubscription,
  deleteAccount,
  deleteCategory,
  deleteSubscription,
  moveCategory,
  updateAccount,
  updateCategory,
  updateSubscription,
} from '@/domain/registrations';
import { sortAccountItems, sortCategories } from '@/domain/sorting';
import type { FinanceState } from '@/domain/types';

type RegistrationsScreenProps = {
  onStateChange: (
    updater: (currentState: FinanceState) => FinanceState,
  ) => Promise<void>;
  state: FinanceState;
};

type PendingDeletion = {
  id: string;
  kind: 'account' | 'category' | 'subscription';
  name: string;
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
  const [pendingDeletion, setPendingDeletion] = useState<PendingDeletion>();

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

  function changeCategoryName(categoryId: string, value: string) {
    const name = value.trim();
    if (name)
      void onStateChange((current) => {
        const category = current.categories.find((item) => item.id === categoryId);
        return category
          ? updateCategory(current, categoryId, { ...category, name })
          : current;
      });
  }

  function changeAccountName(accountId: string, value: string) {
    const name = value.trim();
    if (name)
      void onStateChange((current) => {
        const account = current.accountItems.find((item) => item.id === accountId);
        return account
          ? updateAccount(current, accountId, { ...account, name })
          : current;
      });
  }

  function confirmDeletion() {
    if (!pendingDeletion) return;
    const { id, kind } = pendingDeletion;
    void onStateChange((current) => {
      if (kind === 'category') return deleteCategory(current, id);
      if (kind === 'account') return deleteAccount(current, id);
      return deleteSubscription(current, id);
    });
    setPendingDeletion(undefined);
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
              <input
                aria-label={`Nome da categoria ${category.name}`}
                defaultValue={category.name}
                onBlur={(event) => changeCategoryName(category.id, event.target.value)}
              />
              <input
                aria-label={`Cor da categoria ${category.name}`}
                onChange={(event) =>
                  void onStateChange((current) => {
                    const currentCategory = current.categories.find(
                      (item) => item.id === category.id,
                    );
                    return currentCategory
                      ? updateCategory(current, category.id, {
                          ...currentCategory,
                          color: event.target.value,
                        })
                      : current;
                  })
                }
                type="color"
                value={category.color ?? '#f97316'}
              />
              <select
                aria-label={`Propagação da categoria ${category.name}`}
                defaultValue={category.propagation}
                onChange={(event) =>
                  void onStateChange((current) => {
                    const currentCategory = current.categories.find(
                      (item) => item.id === category.id,
                    );
                    return currentCategory
                      ? updateCategory(current, category.id, {
                          ...currentCategory,
                          propagation: event.target
                            .value as typeof category.propagation,
                        })
                      : current;
                  })
                }
              >
                <option value="zero">Zerar</option>
                <option value="fixed">Fixo</option>
                <option value="installment">Parcelado</option>
              </select>
              {category.propagation === 'installment' ? (
                <input
                  aria-label={`Fim do parcelamento ${category.name}`}
                  defaultValue={category.installmentEndDate}
                  onBlur={(event) =>
                    void onStateChange((current) => {
                      const currentCategory = current.categories.find(
                        (item) => item.id === category.id,
                      );
                      return currentCategory
                        ? updateCategory(current, category.id, {
                            ...currentCategory,
                            installmentEndDate: event.target.value || undefined,
                          })
                        : current;
                    })
                  }
                  type="month"
                />
              ) : null}
              <button
                aria-label={`Mover ${category.name} para cima`}
                onClick={() =>
                  void onStateChange((current) =>
                    moveCategory(current, category.id, 'up'),
                  )
                }
                type="button"
              >
                ↑
              </button>
              <button
                aria-label={`Mover ${category.name} para baixo`}
                onClick={() =>
                  void onStateChange((current) =>
                    moveCategory(current, category.id, 'down'),
                  )
                }
                type="button"
              >
                ↓
              </button>
              <button
                onClick={() =>
                  setPendingDeletion({
                    id: category.id,
                    kind: 'category',
                    name: category.name,
                  })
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
              <input
                aria-label={`Nome da conta ${account.name}`}
                defaultValue={account.name}
                onBlur={(event) => changeAccountName(account.id, event.target.value)}
              />
              <select
                aria-label={`Categoria de ${account.name}`}
                defaultValue={account.categoryId}
                onChange={(event) =>
                  void onStateChange((current) => {
                    const currentAccount = current.accountItems.find(
                      (item) => item.id === account.id,
                    );
                    return currentAccount
                      ? updateAccount(current, account.id, {
                          ...currentAccount,
                          categoryId: event.target.value,
                        })
                      : current;
                  })
                }
              >
                {state.categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <input
                aria-label={`Vencimento de ${account.name}`}
                defaultValue={account.dueDay}
                max="31"
                min="1"
                onBlur={(event) => {
                  const dueDay = Number(event.target.value);
                  if (Number.isInteger(dueDay) && dueDay >= 1 && dueDay <= 31)
                    void onStateChange((current) => {
                      const currentAccount = current.accountItems.find(
                        (item) => item.id === account.id,
                      );
                      return currentAccount
                        ? updateAccount(current, account.id, {
                            ...currentAccount,
                            dueDay,
                          })
                        : current;
                    });
                }}
                type="number"
              />
              <button
                onClick={() =>
                  setPendingDeletion({
                    id: account.id,
                    kind: 'account',
                    name: account.name,
                  })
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
              <input
                aria-label={`Nome da assinatura ${subscription.name}`}
                defaultValue={subscription.name}
                onBlur={(event) => {
                  const name = event.target.value.trim();
                  if (name)
                    void onStateChange((current) => {
                      const currentSubscription = current.subscriptions.find(
                        (item) => item.id === subscription.id,
                      );
                      return currentSubscription
                        ? updateSubscription(current, subscription.id, {
                            ...currentSubscription,
                            name,
                          })
                        : current;
                    });
                }}
              />
              <input
                aria-label={`Valor da assinatura ${subscription.name}`}
                defaultValue={subscription.amount}
                inputMode="decimal"
                onBlur={(event) => {
                  const amount = Number(event.target.value.replace(',', '.'));
                  if (Number.isFinite(amount) && amount >= 0)
                    void onStateChange((current) => {
                      const currentSubscription = current.subscriptions.find(
                        (item) => item.id === subscription.id,
                      );
                      return currentSubscription
                        ? updateSubscription(current, subscription.id, {
                            ...currentSubscription,
                            amount,
                          })
                        : current;
                    });
                }}
              />
              <input
                aria-label={`Grupo da assinatura ${subscription.name}`}
                defaultValue={subscription.tag}
                onBlur={(event) =>
                  void onStateChange((current) => {
                    const currentSubscription = current.subscriptions.find(
                      (item) => item.id === subscription.id,
                    );
                    return currentSubscription
                      ? updateSubscription(current, subscription.id, {
                          ...currentSubscription,
                          tag: event.target.value.trim() || undefined,
                        })
                      : current;
                  })
                }
              />
              <button
                onClick={() =>
                  setPendingDeletion({
                    id: subscription.id,
                    kind: 'subscription',
                    name: subscription.name,
                  })
                }
                type="button"
              >
                Excluir {subscription.name}
              </button>
            </li>
          ))}
        </ul>
      </section>
      {pendingDeletion ? (
        <div className="import-dialog-backdrop">
          <section
            aria-labelledby="delete-registration-title"
            aria-modal="true"
            className="import-dialog"
            role="dialog"
          >
            <h2 id="delete-registration-title">
              Excluir {getDeletionLabel(pendingDeletion.kind)}
            </h2>
            <p>
              Excluir “{pendingDeletion.name}”
              {pendingDeletion.kind === 'category'
                ? ' também remove as contas, os valores mensais e os pagamentos desta categoria.'
                : '?'}
            </p>
            <div className="dialog-actions">
              <button onClick={() => setPendingDeletion(undefined)} type="button">
                Cancelar
              </button>
              <button onClick={confirmDeletion} type="button">
                Confirmar exclusão
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function getDeletionLabel(kind: PendingDeletion['kind']) {
  if (kind === 'category') return 'categoria';
  if (kind === 'account') return 'conta';
  return 'assinatura';
}
