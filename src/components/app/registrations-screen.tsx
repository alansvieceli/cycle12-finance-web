'use client';

import { type CSSProperties, useState } from 'react';
import { CHART_PALETTE } from '@/domain/chart-data';
import { currencyFormatter } from '@/domain/formatters';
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
import { groupSubscriptionsByTag } from '@/domain/subscriptions';
import type { FinanceState } from '@/domain/types';
import { BlurMoneyInput, MoneyInput } from './money-input';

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
  const [subscriptionAmount, setSubscriptionAmount] = useState(0);
  const [subscriptionTag, setSubscriptionTag] = useState('');
  const [section, setSection] = useState<'categories' | 'accounts' | 'subscriptions'>(
    'categories',
  );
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
    if (!name || subscriptionAmount <= 0) return;
    void onStateChange((current) =>
      addSubscription(current, {
        amount: subscriptionAmount,
        id: crypto.randomUUID(),
        name,
        tag: subscriptionTag.trim() || undefined,
      }),
    );
    setSubscriptionAmount(0);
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
      <fieldset aria-label="Seção de cadastros" className="segmented">
        {sections.map(([id, label]) => (
          <button
            aria-pressed={section === id}
            key={id}
            onClick={() => setSection(id)}
            type="button"
          >
            {label}
          </button>
        ))}
      </fieldset>
      {section === 'categories' ? (
        <section className="summary-panel registration-section">
          <h2>Categorias</h2>
          <div className="toolbar">
            <input
              aria-label="Nome da categoria"
              placeholder="Nome da categoria"
              onChange={(event) => setCategoryName(event.target.value)}
              value={categoryName}
            />
            <button className="primary" onClick={createCategory} type="button">
              Adicionar categoria
            </button>
          </div>
          <div aria-hidden="true" className="registration-head cols-categories">
            <span>Nome</span>
            <span>Cor</span>
            <span>Propagação</span>
            <span>Fim do parcelamento</span>
            <span>Cartão de crédito</span>
            <span />
            <span />
            <span />
          </div>
          <ul className="registration-list cols-categories">
            {sortCategories(state.categories).map((category, index) => (
              <li key={category.id}>
                <input
                  aria-label={`Nome da categoria ${category.name}`}
                  defaultValue={category.name}
                  onBlur={(event) =>
                    changeCategoryName(category.id, event.target.value)
                  }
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
                  value={(
                    category.color ?? CHART_PALETTE[index % CHART_PALETTE.length]
                  ).toLowerCase()}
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
                ) : (
                  <span />
                )}
                <input
                  aria-label={`Cartão de crédito ${category.name}`}
                  checked={category.isCreditCard === true}
                  onChange={(event) => {
                    const isCreditCard = event.target.checked;
                    void onStateChange((current) => {
                      const currentCategory = current.categories.find(
                        (item) => item.id === category.id,
                      );
                      return currentCategory
                        ? updateCategory(current, category.id, {
                            ...currentCategory,
                            isCreditCard,
                          })
                        : current;
                    });
                  }}
                  type="checkbox"
                />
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
                  aria-label={`Excluir ${category.name}`}
                  className="danger"
                  onClick={() =>
                    setPendingDeletion({
                      id: category.id,
                      kind: 'category',
                      name: category.name,
                    })
                  }
                  type="button"
                >
                  Excluir
                </button>
                {category.isCreditCard && category.propagation !== 'zero' ? (
                  <p className="summary-note registration-note">
                    Parcelas de compras podem ser copiadas para meses futuros. Use
                    propagação Zerar para cartões.
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {section === 'accounts' ? (
        <section className="summary-panel registration-section">
          <h2>Contas</h2>
          <div className="toolbar">
            <label className="field">
              Nome
              <input
                aria-label="Nome da conta"
                onChange={(event) => setAccountName(event.target.value)}
                value={accountName}
              />
            </label>
            <label className="field">
              Categoria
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
            </label>
            <label className="field field-narrow">
              Vencimento
              <input
                aria-label="Dia de vencimento"
                max="31"
                min="1"
                onChange={(event) => setAccountDueDay(event.target.value)}
                type="number"
                value={accountDueDay}
              />
            </label>
            <button className="primary" onClick={createAccount} type="button">
              Adicionar conta
            </button>
          </div>
          <div aria-hidden="true" className="registration-head cols-accounts">
            <span>Nome</span>
            <span>Categoria</span>
            <span>Vencimento</span>
            <span />
          </div>
          <ul className="registration-list cols-accounts">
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
                  aria-label={`Excluir ${account.name}`}
                  className="danger"
                  onClick={() =>
                    setPendingDeletion({
                      id: account.id,
                      kind: 'account',
                      name: account.name,
                    })
                  }
                  type="button"
                >
                  Excluir
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {section === 'subscriptions' ? (
        <section className="summary-panel registration-section">
          <h2>Assinaturas</h2>
          <div className="toolbar">
            <label className="field">
              Nome
              <input
                aria-label="Nome da assinatura"
                onChange={(event) => setSubscriptionName(event.target.value)}
                value={subscriptionName}
              />
            </label>
            <label className="field">
              Valor
              <MoneyInput
                label="Valor da assinatura"
                onChange={setSubscriptionAmount}
                value={subscriptionAmount}
              />
            </label>
            <label className="field">
              Grupo
              <input
                aria-label="Grupo da assinatura"
                placeholder="Opcional"
                onChange={(event) => setSubscriptionTag(event.target.value)}
                value={subscriptionTag}
              />
            </label>
            <button className="primary" onClick={createSubscription} type="button">
              Adicionar assinatura
            </button>
          </div>
          <div aria-hidden="true" className="registration-head cols-subscriptions">
            <span>Nome</span>
            <span>Valor mensal</span>
            <span>Grupo</span>
            <span />
          </div>
          {groupSubscriptionsByTag(state.subscriptions).map((group, index) => (
            <div key={group.tag}>
              <h3
                className="group-header"
                style={
                  {
                    '--dot': CHART_PALETTE[index % CHART_PALETTE.length],
                  } as CSSProperties
                }
              >
                <span>{group.tag}</span>
                <span>{currencyFormatter.format(group.total)}</span>
              </h3>
              <ul className="registration-list cols-subscriptions">
                {group.subscriptions.map((subscription) => (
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
                    <BlurMoneyInput
                      label={`Valor da assinatura ${subscription.name}`}
                      onCommit={(amount) =>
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
                        })
                      }
                      value={subscription.amount}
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
                      aria-label={`Excluir ${subscription.name}`}
                      className="danger"
                      onClick={() =>
                        setPendingDeletion({
                          id: subscription.id,
                          kind: 'subscription',
                          name: subscription.name,
                        })
                      }
                      type="button"
                    >
                      Excluir
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ) : null}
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
              <button className="danger" onClick={confirmDeletion} type="button">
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

const sections = [
  ['categories', 'Categorias'],
  ['accounts', 'Contas'],
  ['subscriptions', 'Assinaturas'],
] as const;
