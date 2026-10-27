# Registrations Implementation Plan

> **For agentic workers:** Use TDD and execute this plan task-by-task.

**Goal:** Deliver categories, account items, and subscriptions registration.

### Task 1: Categories and accounts

- [ ] Test creation, validation, propagation, edit, order, reference safety,
  deletion confirmation, and empty states.
- [ ] Implement accessible editors and ordering controls.
- [ ] E2E: create/edit/reorder/delete and observe changes in Planning/Summary.

### Task 2: Subscriptions

- [ ] Test subscription validation, groups, `Outros`, ordering, and removal.
- [ ] Implement subscription editor and group view.
- [ ] E2E: changes persist, do not double-count expenses, and export correctly.

**Acceptance:** all registrations use real state, preserve references, and are
validated in E2E before being marked complete.
