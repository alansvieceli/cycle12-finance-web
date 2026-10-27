# Data Lifecycle Implementation Plan

> **For agentic workers:** Use TDD and execute this plan task-by-task.

**Goal:** Make validated finance data persistent, mutable through one client
workspace hook, and exportable as a mobile-compatible backup.

**Architecture:** `src/domain/` owns immutable actions and backup serialization;
IndexedDB stores one normalized `WorkingCopy`; the hook is the only browser
writer. **Spec:** `docs/superpowers/specs/2026-10-27-cycle12-finance-web-design.md`.

### Task 1: Storage and workspace hook

- [ ] Finish corruption-safe IndexedDB load/save/clear tests and hook tests.
- [ ] Persist import, hydration, dirty state, and replacement/reset actions.
- [ ] E2E: import → reload retains state; invalid import preserves state.

### Task 2: Finance mutations and backup export

- [ ] Add tested immutable actions for settings, monthly values, accounts,
  categories, subscriptions, payments, review, and rolling-window advance.
- [ ] Add `createBackupContent` plus canonical-hash round-trip tests.
- [ ] E2E: edit → dirty → export/download → reimport → clean state.

**Acceptance:** no finance data is lost across reload; browser data is local;
web exports pass the mobile contract; `check`, `dup`, and `build` pass.
