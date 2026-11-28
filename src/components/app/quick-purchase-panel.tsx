import { useState } from 'react';
import { formatMonthLabel, parseEditableAmount } from '@/domain/formatters';
import {
  buildCardPurchaseEntries,
  exceedsExtraBalance,
  formatInstallmentPreview,
  getInvoiceMonth,
  getMaxPurchaseInstallments,
  isCurrentInvoiceAvailable,
  type PurchaseEntry,
  type PurchaseInvoice,
  splitPurchaseAmount,
} from '@/domain/purchase';
import { sortAccountItems } from '@/domain/sorting';
import type { FinanceState } from '@/domain/types';

type QuickPurchasePanelProps = {
  onAddCardPurchase: (accountItemId: string, entries: PurchaseEntry[]) => void;
  onAddExtraIncomePurchase: (amount: number) => void;
  state: FinanceState;
  valuesHidden: boolean;
};

type PaymentMethod = 'card' | 'extra';

export function QuickPurchasePanel({
  onAddCardPurchase,
  onAddExtraIncomePurchase,
  state,
  valuesHidden,
}: QuickPurchasePanelProps) {
  const { categories, settings } = state;
  const cards = sortAccountItems(state.accountItems, categories).filter(
    (accountItem) =>
      categories.find((category) => category.id === accountItem.categoryId)
        ?.isCreditCard === true,
  );
  const firstCardId = cards[0]?.id ?? '';

  const [amountText, setAmountText] = useState('');
  const [method, setMethod] = useState<PaymentMethod>(
    cards.length > 0 ? 'card' : 'extra',
  );
  const [accountItemId, setAccountItemId] = useState(firstCardId);
  const [invoice, setInvoice] = useState<PurchaseInvoice>(() =>
    firstCardId && isCurrentInvoiceAvailable(state, firstCardId) ? 'current' : 'next',
  );
  const [installmentsText, setInstallmentsText] = useState('1');

  const parsedAmount = parseEditableAmount(amountText);
  const amount = parsedAmount ?? 0;
  const maxInstallments = getMaxPurchaseInstallments(invoice);
  const installments = Number(installmentsText);
  const validInstallments =
    Number.isInteger(installments) &&
    installments >= 1 &&
    installments <= maxInstallments;
  const exceedsExtra =
    method === 'extra' &&
    exceedsExtraBalance(amount, settings.currentMonthExtraBalance);
  const canConfirm =
    amount > 0 && !exceedsExtra && (method === 'extra' || validInstallments);
  const error =
    parsedAmount === null
      ? 'Informe um valor válido.'
      : exceedsExtra
        ? 'Valor maior que a renda extra do mês.'
        : '';

  function selectInvoice(next: PurchaseInvoice) {
    setInvoice(next);
    const max = getMaxPurchaseInstallments(next);
    setInstallmentsText((count) => (Number(count) > max ? String(max) : count));
  }

  function selectCard(id: string) {
    setAccountItemId(id);
    if (invoice === 'current' && !isCurrentInvoiceAvailable(state, id)) {
      selectInvoice('next');
    }
  }

  function confirm() {
    if (!canConfirm) return;
    if (method === 'card') {
      onAddCardPurchase(
        accountItemId,
        buildCardPurchaseEntries(settings, invoice, amount, installments),
      );
    } else {
      onAddExtraIncomePurchase(amount);
    }
    setAmountText('');
    setInstallmentsText('1');
  }

  const invoiceChoices = (['current', 'next'] as const)
    .filter(
      (which) =>
        which === 'next' ||
        (accountItemId !== '' && isCurrentInvoiceAvailable(state, accountItemId)),
    )
    .map((which) => {
      const { month, year } = getInvoiceMonth(settings, which);
      return {
        id: which,
        label: `${which === 'current' ? 'Atual' : 'Próxima'} · ${formatMonthLabel(year, month)}`,
      };
    });

  return (
    <section aria-labelledby="quick-purchase-title" className="summary-panel">
      <h2 id="quick-purchase-title">Nova compra</h2>
      <label className="field">
        Valor da compra
        <input
          inputMode="decimal"
          onChange={(event) => setAmountText(event.target.value)}
          value={amountText}
        />
      </label>
      <div className="field">
        Pagar com
        <fieldset aria-label="Pagar com" className="segmented">
          <button
            aria-pressed={method === 'card'}
            disabled={cards.length === 0}
            onClick={() => setMethod('card')}
            type="button"
          >
            Cartão de crédito
          </button>
          <button
            aria-pressed={method === 'extra'}
            onClick={() => setMethod('extra')}
            type="button"
          >
            Renda extra
          </button>
        </fieldset>
      </div>
      {cards.length === 0 ? (
        <p className="summary-note">
          Marque uma categoria como cartão de crédito para lançar compras no cartão.
        </p>
      ) : null}
      {method === 'card' ? (
        <>
          <label className="field">
            Cartão
            <select
              onChange={(event) => selectCard(event.target.value)}
              value={accountItemId}
            >
              {cards.map((card) => (
                <option key={card.id} value={card.id}>
                  {card.name}
                </option>
              ))}
            </select>
          </label>
          <div className="field">
            Fatura
            <fieldset aria-label="Fatura" className="segmented">
              {invoiceChoices.map((choice) => (
                <button
                  aria-pressed={invoice === choice.id}
                  key={choice.id}
                  onClick={() => selectInvoice(choice.id)}
                  type="button"
                >
                  {choice.label}
                </button>
              ))}
            </fieldset>
          </div>
        </>
      ) : null}
      <div className="toolbar">
        {method === 'card' ? (
          <>
            <input
              aria-label="Parcelas"
              max={maxInstallments}
              min="1"
              onChange={(event) => setInstallmentsText(event.target.value)}
              type="number"
              value={installmentsText}
            />
            {validInstallments && installments > 1 && amount > 0 ? (
              <span className="summary-note">
                {formatInstallmentPreview(
                  splitPurchaseAmount(amount, installments),
                  valuesHidden,
                )}
              </span>
            ) : null}
          </>
        ) : null}
        <button
          className="primary"
          disabled={!canConfirm}
          onClick={confirm}
          type="button"
        >
          Lançar compra
        </button>
      </div>
      {error ? <p aria-live="polite">{error}</p> : null}
    </section>
  );
}
