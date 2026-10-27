# Summary and Payments Implementation Plan

> **For agentic workers:** Use TDD and execute this plan task-by-task.

**Goal:** Deliver the mockup's Resumo and contextual Pagamentos with live,
mobile-equivalent calculations and persistence.

### Task 1: Summary metrics and projections

- [ ] Test and render balance, commitment, paid/pending, due dates, category
  distribution, projection, history, salary allocation, trends, and goal data.
- [ ] Implement value masking and quick extra-income editing.
- [ ] E2E: imported backup metrics match synthetic expected values; edit updates
  dirty state and survives reload.

### Task 2: Payments

- [ ] Test paid/review toggle, current-month amount, account adjustment, and
  account creation semantics.
- [ ] Implement the contextual payments view from Resumo.
- [ ] E2E: toggle payment/review, reload, and verify Summary totals change.

**Acceptance:** every mockup KPI uses real data and every payment mutation is
persisted and E2E-tested.
