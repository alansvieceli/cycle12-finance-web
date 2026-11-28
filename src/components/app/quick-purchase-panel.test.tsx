import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { emptyFinanceState, type FinanceState } from '@/domain/types';
import { QuickPurchasePanel } from './quick-purchase-panel';

afterEach(cleanup);

const baseState: FinanceState = {
  ...emptyFinanceState,
  accountItems: [
    { categoryId: 'housing', dueDay: 5, id: 'rent', name: 'Aluguel', sortOrder: 0 },
    { categoryId: 'card', dueDay: 10, id: 'nubank', name: 'Nubank', sortOrder: 0 },
  ],
  categories: [
    { id: 'housing', name: 'Moradia', propagation: 'fixed', sortOrder: 0 },
    {
      id: 'card',
      isCreditCard: true,
      name: 'Cartão',
      propagation: 'zero',
      sortOrder: 1,
    },
  ],
  settings: {
    ...emptyFinanceState.settings,
    currentMonthExtraBalance: 500,
    windowStartMonth: 11,
    windowStartYear: 2026,
  },
};

function renderPanel(state = baseState, valuesHidden = false) {
  const onAddCardPurchase = vi.fn();
  const onAddExtraIncomePurchase = vi.fn();
  render(
    <QuickPurchasePanel
      onAddCardPurchase={onAddCardPurchase}
      onAddExtraIncomePurchase={onAddExtraIncomePurchase}
      state={state}
      valuesHidden={valuesHidden}
    />,
  );
  return { onAddCardPurchase, onAddExtraIncomePurchase };
}

const amountInput = () => screen.getByLabelText('Valor da compra');
const installmentsInput = () => screen.getByLabelText('Parcelas');
const confirmButton = () => screen.getByRole('button', { name: 'Lançar compra' });

test('lists only accounts from credit card categories', () => {
  renderPanel();
  const options = within(screen.getByRole('combobox', { name: 'Cartão' })).getAllByRole(
    'option',
  );
  expect(options.map((option) => option.textContent)).toEqual(['Nubank']);
});

test('confirms a card purchase split across installments', () => {
  const { onAddCardPurchase } = renderPanel();
  fireEvent.change(amountInput(), { target: { value: '2.340,45' } });
  fireEvent.click(screen.getByRole('button', { name: 'Próxima · Dez/2026' }));
  fireEvent.change(installmentsInput(), { target: { value: '3' } });

  expect(screen.getByText(/^3x de R\$\s780,15$/)).toBeInTheDocument();

  fireEvent.click(confirmButton());
  expect(onAddCardPurchase).toHaveBeenCalledWith('nubank', [
    { amount: 780.15, month: 12, year: 2026 },
    { amount: 780.15, month: 1, year: 2027 },
    { amount: 780.15, month: 2, year: 2027 },
  ]);
});

test('hides Atual when the current invoice is paid', () => {
  renderPanel({
    ...baseState,
    paymentStatuses: [{ accountItemId: 'nubank', isPaid: true, month: 11, year: 2026 }],
  });
  expect(screen.queryByRole('button', { name: /^Atual/ })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Próxima · Dez/2026' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
});

test('clamps installments when the invoice changes to next', () => {
  renderPanel();
  expect(screen.getByRole('button', { name: 'Atual · Nov/2026' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  fireEvent.change(installmentsInput(), { target: { value: '12' } });
  fireEvent.click(screen.getByRole('button', { name: 'Próxima · Dez/2026' }));
  expect(installmentsInput()).toHaveValue(11);
});

test('blocks a renda extra purchase above the balance', () => {
  const { onAddExtraIncomePurchase } = renderPanel();
  fireEvent.click(screen.getByRole('button', { name: 'Renda extra' }));
  fireEvent.change(amountInput(), { target: { value: '600' } });

  expect(screen.getByText('Valor maior que a renda extra do mês.')).toBeInTheDocument();
  expect(confirmButton()).toBeDisabled();

  fireEvent.change(amountInput(), { target: { value: '500' } });
  fireEvent.click(confirmButton());
  expect(onAddExtraIncomePurchase).toHaveBeenCalledWith(500);
});

test('rejects an unparsable amount', () => {
  renderPanel();
  fireEvent.change(amountInput(), { target: { value: 'abc' } });
  expect(screen.getByText('Informe um valor válido.')).toBeInTheDocument();
  expect(confirmButton()).toBeDisabled();
});

test('disables the card option without card categories', () => {
  renderPanel({ ...baseState, categories: [baseState.categories[0]] });
  expect(screen.getByRole('button', { name: 'Cartão de crédito' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Renda extra' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(
    screen.getByText(
      'Marque uma categoria como cartão de crédito para lançar compras no cartão.',
    ),
  ).toBeInTheDocument();
  expect(screen.queryByLabelText('Parcelas')).not.toBeInTheDocument();
});

test('masks the preview when values are hidden', () => {
  renderPanel(baseState, true);
  fireEvent.change(amountInput(), { target: { value: '100' } });
  expect(screen.queryByText(/x de/)).not.toBeInTheDocument();
  fireEvent.change(installmentsInput(), { target: { value: '2' } });
  expect(screen.getByText('2x de R$ ••••')).toBeInTheDocument();
});

test('clears the amount after a purchase', () => {
  renderPanel();
  fireEvent.change(amountInput(), { target: { value: '100' } });
  fireEvent.change(installmentsInput(), { target: { value: '4' } });
  fireEvent.click(confirmButton());
  expect(amountInput()).toHaveValue('');
  expect(installmentsInput()).toHaveValue(1);
  expect(confirmButton()).toBeDisabled();
});
