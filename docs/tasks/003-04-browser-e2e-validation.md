# Task 003-04: Browser E2E validation

Status: completed.

## Result

- Playwright Chromium is configured by `npm run test:e2e` and is also required
  by `npm run check`.
- The browser suite uses in-memory synthetic backups and verifies native file
  selection, valid transition to `Resumo`, IndexedDB restoration, canonical
  export/download/reimport, malformed-file rejection, and SHA-256 integrity
  rejection.
- Vitest is explicitly limited to `src/**/*.test.{ts,tsx}` so it cannot try to
  execute Playwright's `e2e/` tests.

## Evidence

- `npm run biome:ci` passed.
- `npm run typecheck` passed.
- `npm run test:coverage` passed: 10 files, 36 tests, 91.10% statements and
  83.14% branches.
- `npm run knip` and `npm run knip:production` passed.
- `npx playwright test --grep "downloads a new compatible backup" --timeout=5000`
  passed: exported backup downloaded, status updated, and file reimported.
- `npm run dup` and `npm run build` passed.
