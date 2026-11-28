import { useState } from 'react';
import { formatMonthLabel } from '@/domain/formatters';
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
import { MoneyInput } from './money-input';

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

  const [amount, setAmount] = useState(0);
  const [method, setMethod] = useState<PaymentMethod>(
    cards.length > 0 ? 'card' : 'extra',
  );
  const [accountItemId, setAccountItemId] = useState(firstCardId);
  const [invoice, setInvoice] = useState<PurchaseInvoice>(() =>
    firstCardId && isCurrentInvoiceAvailable(state, firstCardId) ? 'current' : 'next',
  );
  const [installmentsText, setInstallmentsText] = useState('1');

  const effectiveMethod = cards.length > 0 ? method : 'extra';
  const effectiveCardId = cards.some((card) => card.id === accountItemId)
    ? accountItemId
    : firstCardId;
  const effectiveInvoice =
    invoice === 'current' && !isCurrentInvoiceAvailable(state, effectiveCardId)
      ? 'next'
      : invoice;

  const maxInstallments = getMaxPurchaseInstallments(effectiveInvoice);
  const installmentsValue =
    Number(installmentsText) > maxInstallments
      ? String(maxInstallments)
      : installmentsText;
  const installments = Number(installmentsValue);
  const validInstallments =
    Number.isInteger(installments) &&
    installments >= 1 &&
    installments <= maxInstallments;
  const exceedsExtra =
    effectiveMethod === 'extra' &&
    exceedsExtraBalance(amount, settings.currentMonthExtraBalance);
  const canConfirm =
    amount > 0 && !exceedsExtra && (effectiveMethod === 'extra' || validInstallments);
  const error = exceedsExtra ? 'Valor maior que a renda extra do mês.' : '';

  function selectInvoice(next: PurchaseInvoice) {
    setInvoice(next);
    const max = getMaxPurchaseInstallments(next);
    setInstallmentsText((count) => (Number(count) > max ? String(max) : count));
  }

  function selectCard(id: string) {
    setAccountItemId(id);
    if (effectiveInvoice === 'current' && !isCurrentInvoiceAvailable(state, id)) {
      selectInvoice('next');
    }
  }

  function confirm() {
    if (!canConfirm) return;
    if (effectiveMethod === 'card') {
      onAddCardPurchase(
        effectiveCardId,
        buildCardPurchaseEntries(settings, effectiveInvoice, amount, installments),
      );
    } else {
      onAddExtraIncomePurchase(amount);
    }
    setAmount(0);
    setInstallmentsText('1');
  }

  const invoiceChoices = (['current', 'next'] as const)
    .filter(
      (which) =>
        which === 'next' ||
        (effectiveCardId !== '' && isCurrentInvoiceAvailable(state, effectiveCardId)),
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
      <div className="form-stack">
        <div className="field">
          Valor da compra
          <MoneyInput label="Valor da compra" onChange={setAmount} value={amount} />
        </div>
        <div className="field">
          Pagar com
          <fieldset aria-label="Pagar com" className="segmented">
            <button
              aria-pressed={effectiveMethod === 'card'}
              disabled={cards.length === 0}
              onClick={() => setMethod('card')}
              type="button"
            >
              Cartão de crédito
            </button>
            <button
              aria-pressed={effectiveMethod === 'extra'}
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
        {effectiveMethod === 'card' ? (
          <>
            <div className="form-row">
              <label className="field">
                Cartão
                <select
                  onChange={(event) => selectCard(event.target.value)}
                  value={effectiveCardId}
                >
                  {cards.map((card) => (
                    <option key={card.id} value={card.id}>
                      {card.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Parcelas
                <select
                  onChange={(event) => setInstallmentsText(event.target.value)}
                  value={installmentsValue}
                >
                  {Array.from({ length: maxInstallments }, (_, index) =>
                    String(index + 1),
                  ).map((count) => (
                    <option key={count} value={count}>
                      {count}x
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="field">
              Fatura
              <fieldset aria-label="Fatura" className="segmented">
                {invoiceChoices.map((choice) => (
                  <button
                    aria-pressed={effectiveInvoice === choice.id}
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
        <div className="form-actions">
          <div>
            {effectiveMethod === 'card' &&
            validInstallments &&
            installments > 1 &&
            amount > 0 ? (
              <span className="summary-note">
                {formatInstallmentPreview(
                  splitPurchaseAmount(amount, installments),
                  valuesHidden,
                )}
              </span>
            ) : null}
            <p aria-live="polite" className="form-error">
              {error}
            </p>
          </div>
          <button
            className="primary"
            disabled={!canConfirm}
            onClick={confirm}
            type="button"
          >
            Lançar compra
          </button>
        </div>
      </div>
    </section>
  );
}
