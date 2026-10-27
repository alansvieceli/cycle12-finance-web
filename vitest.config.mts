import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      exclude: ['src/**/*.test.{ts,tsx}'],
      include: [
        'src/domain/**/*.{ts,tsx}',
        'src/hooks/**/*.{ts,tsx}',
        'src/storage/**/*.{ts,tsx}',
      ],
      provider: 'v8',
      thresholds: { branches: 80, functions: 80, lines: 80, statements: 80 },
    },
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
  },
});
