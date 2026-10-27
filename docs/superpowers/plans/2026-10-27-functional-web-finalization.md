# Cycle12 Finance Web Functional Finalization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the approved desktop Cycle12 workspace as a real, persistent,
editable, and mobile-compatible finance application — not an import preview.

**Architecture:** The browser first validates and persists a normalized
`FinanceState`; only then does it render the approved desktop workspace shell.
One client workspace hook is the sole writer of IndexedDB and the source for
all screens. Pure finance and backup contracts remain in `src/domain/`; each
visual feature reads state through the hook and dispatches tested actions.

**Tech Stack:** Next.js App Router, React, TypeScript, IndexedDB/Web Crypto,
Vitest, React Testing Library, Playwright Chromium, Biome, Knip, and jscpd.

**Spec:** `docs/superpowers/specs/2026-10-27-cycle12-finance-web-design.md`

## Starting point and visual contract

- The current import parser and temporary `Resumo` card are foundation code,
  not a completed workspace. The temporary card is removed when Task 2 lands.
- The approved desktop mockup at
  `docs/designs/cycle12-finance-web-workspace-approved.png` is the visual
  contract for the workspace: sidebar navigation, desktop content density, top
  backup status/actions, and the `Resumo` information hierarchy must be
  implemented with real data.
- Task 2 compares the synthetic-data workspace screenshot to this approved
  reference; do not invent a new visual direction.

## Global Constraints

- No backend, API routes, server actions, authentication, cloud sync, paid
  services, reminders, access lock, or AI.
- A `.c12f` file, imported finance data, browser database content, and tokens
  never enter source control, test output, screenshots, traces, or logs.
- Imported data is validated before replacement, persisted only in IndexedDB,
  and exported only through an explicit user download.
- Preserve the mobile app's finance meaning, rolling-window rules, canonical
  SHA-256 backup envelope, and Brazilian Portuguese UI copy.
- No feature is marked complete without a focused unit/component test where
  applicable and a Playwright E2E flow that performs the real user action.
- `npm run check`, `npm run dup`, and `npm run build` must pass at each task
  boundary; `npm run check` includes E2E.

## Review Focus

- A valid import persists, reopens after reload, and never silently replaces
  dirty work — Tasks 1–2 E2E.
- Every edit changes the dirty status and survives reload before export —
  Tasks 1, 3–6 E2E.
- Exported data passes the mobile-compatible validator and can be reimported —
  Task 6 unit and E2E.
- Planning adjustments, installment propagation, payment/review state, and
  window advance match mobile behavior — Tasks 1, 4, and 6 tests.
- The final workspace visually follows the approved mockup at desktop width
  and remains keyboard reachable — Tasks 2–7 screenshot/accessibility checks.

### Task 1: Finish the data lifecycle before rendering the workspace

**Files:**
- Create: `src/storage/working-copy.ts`, `src/domain/finance-actions.ts`,
  `src/hooks/use-finance-workspace.ts`, supporting tests and synthetic fixtures
- Modify: `src/domain/backup.ts`, `src/components/app/workspace-bootstrap.tsx`
- Test: domain, storage, hook, and Playwright import/reload/dirty tests

**Interfaces:**
- Produces `useFinanceWorkspace()` with `state`, `isHydrated`, `isDirty`,
  `lastExportedAt`, `importBackup`, `updateState`, `markExported`, and `reset`.
- Produces `createBackupContent(state, exportedAt)` compatible with the mobile
  backup validator.

- [ ] Write failing tests for IndexedDB empty/load/save/corrupt paths, valid
  import, dirty replacement confirmation, export round trip, and reload.
- [ ] Implement the IndexedDB adapter and immutable finance actions using the
  already ported domain calculations; delete the temporary in-memory summary.
- [ ] Implement the workspace hook so only it writes the browser working copy.
- [ ] Add E2E: import a synthetic valid backup, reload, observe persisted data;
  edit one value, observe dirty state; decline and accept replacement safely.
- [ ] Run quality gates and record the exact import/persistence coverage.

### Task 2: Implement the approved workspace shell with real state

**Files:**
- Create: `src/components/app/{workspace-shell,import-screen,sidebar,topbar,
  backup-menu,dirty-status,confirm-dialog}.tsx`, reusable UI primitives
- Modify: `src/app/globals.css`, `src/components/app/workspace-bootstrap.tsx`
- Test: shell/import/backup components and `e2e/workspace-shell.spec.ts`

**Interfaces:**
- Consumes `useFinanceWorkspace()` from Task 1.
- Produces primary navigation for `Resumo`, `Gráficos`, `Planejar`,
  `Cadastros`, and `Ajustes`; `Pagamentos` remains contextual from `Resumo`.

- [ ] Write failing component and E2E tests for first import, existing working
  copy startup, sidebar navigation, keyboard navigation, dirty status, guarded
  import/reset, and export action state.
- [ ] Rebuild the exact approved mockup shell around live state: desktop
  sidebar, top backup actions/status, content canvas, value-visibility toggle,
  responsive fallback, and no placeholder dashboard.
- [ ] Capture a Playwright desktop screenshot only from synthetic data for
  visual review; never retain user data artifacts.
- [ ] Run all gates and require review of the rendered shell before features
  are marked complete.

### Task 3: Deliver functional Resumo and contextual Pagamentos

**Files:**
- Create: `src/features/summary/*`, `src/features/payments/*`
- Test: feature unit/component tests and `e2e/summary-payments.spec.ts`

**Interfaces:**
- Consumes workspace state/actions and existing calculation/chart helpers.
- Produces current-month KPIs, projection/history views, extra-income editing,
  payment/review toggles, and a contextual payments route/panel.

- [ ] Write failing tests for balance, commitment, paid/pending totals,
  subscriptions exclusion, masking, quick extra income, history, and payment
  review mutation.
- [ ] Implement the approved `Resumo` hierarchy with real current-month data;
  implement contextual `Pagamentos` using the same state.
- [ ] Add E2E that imports synthetic data, changes extra income and payment
  state, verifies KPI updates/dirty status, reloads, and verifies persistence.
- [ ] Run all gates.

### Task 4: Deliver functional Planejar

**Files:**
- Create: `src/features/planning/{planning-screen,monthly-value-grid,
  value-list-import,adjustment-dialog}.tsx`
- Test: component tests and `e2e/planning.spec.ts`

**Interfaces:**
- Consumes selected account, monthly values, and finance actions from Task 1.
- Produces editable 12-month values, list paste/preview, additions,
  subtractions, installments, and current-month review.

- [ ] Write failing tests for direct month edit, Brazilian currency input,
  list preview/replacement, adjustment modes, installment bounds, and no data
  loss on cancel.
- [ ] Implement the dense desktop planning grid specified by the mockup using
  real selected-account data.
- [ ] Add E2E for edit, adjustment, installment propagation, dirty status,
  reload, and summary total reconciliation.
- [ ] Run all gates.

### Task 5: Deliver functional Cadastros

**Files:**
- Create: `src/features/registrations/{registrations-screen,category-editor,
  account-editor,subscription-editor}.tsx`
- Test: editor tests and `e2e/registrations.spec.ts`

**Interfaces:**
- Consumes workspace actions and ordering helpers.
- Produces category, account, and subscription create/edit/reorder/delete
  workflows, including subscription groups and `Outros`.

- [ ] Write failing tests for validation, category references, ordering,
  destructive confirmation, propagation type, subscription tags, and frozen
  edit ordering.
- [ ] Implement the approved registration screens and dialogs with accessible
  labels; do not use unconnected controls.
- [ ] Add E2E for create/edit/delete/reorder and verify the changed records in
  `Planejar` and `Resumo` after reload.
- [ ] Run all gates.

### Task 6: Deliver Gráficos, Ajustes, and finished backup management

**Files:**
- Create: `src/features/charts/*`, `src/features/settings/*`
- Modify: `src/domain/backup.ts`, workspace shell and backup menu
- Test: chart/settings tests and `e2e/charts-settings-backup.spec.ts`

**Interfaces:**
- Consumes all persisted finance state and actions.
- Produces accessible text-equivalent charts, settings, window advance,
  explicit backup export, guarded reset, and reimport verification.

- [ ] Write failing tests for derived chart data, masking, thresholds, goal,
  salary, visible months, window advance, reset, and canonical export.
- [ ] Implement CSS/SVG charts with text alternatives; implement every mobile
  setting except reminders and access lock.
- [ ] Implement export via Blob/download and revalidate before export; update
  dirty state only after content construction succeeds.
- [ ] Add E2E for settings/edit/chart reflection, export/download/reimport,
  dirty clearing, and reset confirmation.
- [ ] Run all gates.

### Task 7: Prove mobile compatibility, visual completeness, and release quality

**Files:**
- Create: `src/domain/mobile-compatibility.test.ts`,
  `docs/quality/backup-compatibility.md`, `e2e/release-acceptance.spec.ts`
- Modify: `README.md`, `docs/app-context.md`, active spec completion notes

**Interfaces:**
- Consumes every feature and test fixture from Tasks 1–6.
- Produces explicit evidence for backup compatibility and every supported
  end-to-end user journey.

- [ ] Write cross-product conformance tests that validate web exports through
  the mobile rules, including supported old-field omissions and tampered hash.
- [ ] Add a release E2E journey: import → Resumo → Plan → Cadastros →
  Pagamentos → Gráficos → Ajustes → export → reload/reimport → reset.
- [ ] Compare the synthetic-data workspace screenshot with the approved mockup
  and correct visual deviations before completion.
- [ ] Run `npm run check && npm run dup && npm run build`; update all docs with
  what is delivered, exclusions, coverage, and known browser-data risk.
- [ ] Request final code review and resolve all critical/important findings.

## Completion checklist

- The import screen never leads to a dead-end preview; a valid backup opens the
  complete persistent workspace.
- Every approved mockup area is wired to live state and supports the specified
  mobile-equivalent actions.
- Every destructive operation confirms its effect; every backup boundary is
  validated.
- Every implemented user flow has a passing E2E test using only synthetic data.
- The mobile app accepts an exported web `.c12f` backup.
- No placeholder, mock-only control, or "coming soon" finance screen remains.

## Self-review

- **Spec coverage:** Tasks 1–6 map directly to import/persistence, all five
  primary areas plus contextual payments, and export/reset; Task 7 proves the
  cross-product and release criteria.
- **Step scan:** Each task names exact boundaries, tests, user-visible result,
  E2E proof, and quality gate.
- **Type consistency:** `FinanceState` is validated at import, persisted by one
  hook, mutated by domain actions, and exported from that same state.
- **Review focus:** Persistence, destructive replacement, backup integrity,
  mobile semantics, keyboard use, and visual fidelity each have assigned E2E
  coverage.
- **Proportion:** The plan removes the temporary preview and delivers the
  agreed application in seven dependent, testable increments.
