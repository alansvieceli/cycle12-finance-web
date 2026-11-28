import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { emptyFinanceState, type FinanceState } from '@/domain/types';
import { RegistrationsScreen } from './registrations-screen';

afterEach(cleanup);

const warning =
  'Parcelas de compras podem ser copiadas para meses futuros. Use propagação Zerar para cartões.';

function stateWith(
  category: Partial<FinanceState['categories'][number]>,
): FinanceState {
  return {
    ...emptyFinanceState,
    categories: [
      { id: 'card', name: 'Cartão', propagation: 'fixed', sortOrder: 1, ...category },
    ],
  };
}

test('shows the propagation warning for a non-zero credit card category', () => {
  render(
    <RegistrationsScreen
      onStateChange={vi.fn()}
      state={stateWith({ isCreditCard: true })}
    />,
  );
  expect(screen.getByText(warning)).toBeInTheDocument();
});

test('hides the warning when propagation is Zerar', () => {
  render(
    <RegistrationsScreen
      onStateChange={vi.fn()}
      state={stateWith({ isCreditCard: true, propagation: 'zero' })}
    />,
  );
  expect(screen.queryByText(warning)).not.toBeInTheDocument();
});

test('checking Cartão de crédito marks the category', async () => {
  const onStateChange = vi.fn().mockResolvedValue(undefined);
  const state = stateWith({});
  render(<RegistrationsScreen onStateChange={onStateChange} state={state} />);

  fireEvent.click(screen.getByLabelText('Cartão de crédito Cartão'));

  const updater = onStateChange.mock.calls[0]?.[0] as (s: FinanceState) => FinanceState;
  expect(updater(state).categories[0]?.isCreditCard).toBe(true);
});
