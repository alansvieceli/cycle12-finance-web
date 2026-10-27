import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import Home from './page';

test('shows the backup import entry point', () => {
  render(<Home />);

  expect(screen.getByRole('heading', { name: 'Importar backup' })).toBeInTheDocument();
});
