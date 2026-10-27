# Planning Implementation Plan

> **For agentic workers:** Use TDD and execute this plan task-by-task.

**Goal:** Deliver the 12-month desktop planning workflow with mobile-equivalent
currency, list, adjustment, and installment behavior.

### Task 1: Monthly planning grid

- [ ] Test account selection, twelve values, Brazilian currency entry, and
  month/current-value presentation.
- [ ] Implement editable dense grid using persisted actions.

### Task 2: Bulk and adjustment workflows

- [ ] Test pasted-list preview/replacement, addition/subtraction, installment
  propagation/end date, cancel, and malformed input.
- [ ] Implement dialogs and previews with destructive confirmation where needed.
- [ ] E2E: edit/list/adjust/installment → reload → Summary reconciliation.

**Acceptance:** all planning writes are visible in Resumo and export, persist
after reload, and have unit plus E2E coverage.
