# Task 004-01: Resumo funcional

Status: completed.

## Scope

Implement the approved desktop `Resumo` with state-derived KPIs, projection,
category distribution, and current-month accounts. Payment toggles must persist
in the browser working copy and set the backup status to unexported.

## Verification

- Unit tests for state-derived summary data and payment toggles.
- Browser test covering a payment update, persistence after reload, and the
  resulting Summary totals.

## Result

- `Resumo` renders live balance, commitment, paid/pending values, expense
  projection, category distribution, and current-month accounts from the
  imported `FinanceState`.
- A payment status can be toggled directly from its table row. The change is
  persisted in IndexedDB and marks the workspace as not exported.
- `buildSummaryData` and `toggleAccountPayment` isolate the finance semantics
  from the visual components.

## Evidence

- `npm run test:coverage` passed: 12 files and 41 tests.
- `npm run test:e2e` passed: 7 Chromium tests, including payment persistence.
