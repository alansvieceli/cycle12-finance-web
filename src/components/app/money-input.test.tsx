import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { BlurMoneyInput } from './money-input';

afterEach(cleanup);

test('commits the masked amount only on blur', () => {
  const onCommit = vi.fn();
  render(<BlurMoneyInput label="Valor" onCommit={onCommit} value={12} />);
  const input = screen.getByLabelText('Valor');
  expect(input).toHaveProperty('value', '12,00');

  fireEvent.change(input, { target: { value: '12,005' } });
  expect(input).toHaveProperty('value', '120,05');
  expect(onCommit).not.toHaveBeenCalled();

  fireEvent.blur(input);
  expect(onCommit).toHaveBeenCalledWith(120.05);
});

test('skips the commit when the amount did not change and follows new values', () => {
  const onCommit = vi.fn();
  const { rerender } = render(
    <BlurMoneyInput label="Valor" onCommit={onCommit} value={12} />,
  );
  const input = screen.getByLabelText('Valor');
  fireEvent.blur(input);
  expect(onCommit).not.toHaveBeenCalled();

  rerender(<BlurMoneyInput label="Valor" onCommit={onCommit} value={30} />);
  expect(input).toHaveProperty('value', '30,00');
});
