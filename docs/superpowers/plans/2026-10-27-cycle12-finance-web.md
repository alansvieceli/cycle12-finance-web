# Cycle12 Finance Web Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a local-first Next.js desktop companion that can import, edit,
persist, and export Cycle12 Finance `.c12f` backups with functional parity to
the mobile finance workflows.

**Architecture:** The App Router provides an interactive browser workspace;
the finance data, files, IndexedDB, and Web Crypto use explicit client-only
boundaries. Framework-independent modules in `src/domain/` own the finance
contract, calculations, backup validation, canonical JSON, and migrations;
client hooks own persistence and UI actions. The current mobile backup validator
is the compatibility authority: accept format version 1 with its supported
omissions and reject unknown future versions.

**Tech Stack:** Next.js App Router, React, TypeScript strict mode, IndexedDB,
Web Crypto, Vitest, React Testing Library, Biome, Knip, jscpd, Husky, and
lint-staged.

**Spec:** `docs/superpowers/specs/2026-10-27-cycle12-finance-web-design.md`

## Global Constraints

- No backend, API routes, server actions, authentication, remote sync, paid
  service, AI, browser reminders, or browser access lock.
- Finance data and `.c12f` files stay in the browser and never enter logs,
  source control, analytics, or test fixtures.
- Persist the normalized `FinanceState` in IndexedDB and show unexported local
  changes.
- Use Brazilian Portuguese, sentence-case UI copy, and finance meanings that
  match the mobile app.
- Keep pure domain code framework-independent under `src/domain/`; use browser
  APIs only in client-boundary files.
- Validate with Biome, TypeScript, Vitest coverage, Knip, jscpd, and a
  production Next build. Domain coverage stays at or above 80%.

## Review Focus

- Tampered, invalid JSON, broken references, and unknown backup versions never
  replace a valid browser working copy; tested in Task 3.
- Import over edited, unexported work requires explicit confirmation; tested in
  Task 5.
- A browser restart restores the last normalized working copy and its dirty
  status; tested in Task 4.
- Window advance matches propagation, extra-balance reset, status cleanup, and
  history truncation from mobile; tested in Task 2.
- An exported backup passes the mobile canonical SHA-256 contract; tested in
  Tasks 3 and 8.

## Pre-execution UI gate

Before executing Task 1, show a disposable browser mockup of the desktop
`Resumo` workspace and collect user approval. It is visual-only: it uses no
real backup values and writes no product source. The approval fixes information
hierarchy, not the finance behavior below.

---

### Task 1: Scaffold the Next.js quality baseline

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `.gitignore`,
  `biome.json`, `knip.json`, `vitest.config.mts`, `vitest.setup.ts`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`,
  `src/app/error.tsx`, `src/app/loading.tsx`, `.husky/pre-commit`,
  `.husky/commit-msg`, `README.md`
- Modify: `docs/app-context.md`, `docs/standards/code-quality-tooling.md`

**Interfaces:**
- Produces `npm run dev`, `build`, `typecheck`, `test`, `test:coverage`,
  `biome:ci`, `format:check`, `knip`, `knip:production`, `dup`, and `check`.
- Produces the `@/*` TypeScript alias used by every later task.

- [x] **Step 1: Scaffold the App Router project**

Run: `npx create-next-app@latest . --ts --app --src-dir --import-alias "@/*" --use-npm --eslint false`

- [x] **Step 2: Add the required quality and test dependencies**

Install current compatible Biome, Knip, Vitest, React Testing Library, jsdom,
jscpd, Husky, and lint-staged only. Do not add a UI, state, date, chart, or
IndexedDB package.

- [x] **Step 3: Configure scripts, Biome, Knip, Vitest coverage, hooks, semantic commits, and ignores**

Adopt the mobile quality baseline, adapting Knip entry points to `src/app/`.
Ignore `.next/`, `coverage/`, and `.superpowers/`; never use a real backup as a
fixture.

- [x] **Step 4: Write the root-page smoke test, verify failure, then implement the minimal import-first root UI**

Test: `src/app/page.test.tsx` expects a `Importar backup` heading. Keep
`page.tsx` server-rendered and place browser work behind a client component.

- [x] **Step 5: Run initial validation and commit**

Run: `npm run typecheck && npm run biome:ci && npm run test && npm run build`

```bash
git add .
git commit -m "build: scaffold cycle12 finance web"
```

### Task 2: Port the pure finance contract and calculations

**Files:**
- Create: `src/domain/types.ts`, `src/domain/formatters.ts`,
  `src/domain/calculations.ts`, `src/domain/window-advance.ts`,
  `src/domain/subscriptions.ts`, `src/domain/sorting.ts`, `src/domain/chart-data.ts`
- Test: `src/domain/calculations.test.ts`, `src/domain/window-advance.test.ts`,
  `src/domain/subscriptions.test.ts`, `src/domain/formatters.test.ts`

**Interfaces:**
- Produces `FinanceState`, `createProjectionMonths`,
  `calculateMonthlyTotalExpenses`, `calculatePaymentSummary`, `advanceWindow`,
  `calculateSubscriptionsMonthlyTotal`, and Brazilian currency/month formatters.

- [x] **Step 1: Write failing synthetic-state conformance tests**

Cover totals, available income, commitment, paid/pending values, subscription
exclusion, category ordering, and formatting.

- [x] **Step 2: Port the mobile types, pure helpers, and calculations**

Port behavior from the mobile `types/finance.ts`, calculation, formatting,
sorting, subscription, chart-data, and window-advance modules without importing
React Native code.

- [x] **Step 3: Write failing window-advance tests, then implement it**

Cover fixed/zero/installment propagation, invalid end date, clearing current
extra balance and outgoing statuses, and twelve-entry history truncation.

- [x] **Step 4: Verify domain tests/coverage and commit**

Run: `npm run test -- src/domain && npm run test:coverage`

```bash
git add src/domain
git commit -m "feat: add finance domain contract"
```

### Task 3: Implement mobile-compatible `.c12f` import and export

**Files:**
- Create: `src/domain/backup.ts`, `src/domain/backup-crypto.ts`,
  `src/domain/backup-errors.ts`, `src/domain/backup-fixtures.ts`
- Test: `src/domain/backup.test.ts`, `src/domain/backup-crypto.test.ts`

**Interfaces:**
- Consumes `FinanceState` from Task 2.
- Produces `parseAndValidateBackupContent(content: string): Promise<FinanceState>`,
  `createBackupContent(state: FinanceState, exportedAt: string): Promise<string>`,
  and `BackupValidationError`.

- [ ] **Step 1: Write failing round-trip and canonical-hash tests using synthetic fixtures**

Assert format `cycle12-finance-backup`, format version 1, storage version 2,
and a canonical SHA-256 hash.

- [ ] **Step 2: Implement canonical serialization and Web Crypto SHA-256**

Match the mobile hash casing and deterministic property ordering exactly.

- [ ] **Step 3: Write failing rejection tests and implement the validator/normalizer**

Test invalid JSON, tampered hashes, missing references, valid old omissions,
and unknown future versions. Port only pure mobile behavior from
`financeBackup.ts`.

- [ ] **Step 4: Verify backup tests/coverage and commit**

Run: `npm run test -- src/domain/backup && npm run test:coverage`

```bash
git add src/domain
git commit -m "feat: add compatible backup import export"
```

### Task 4: Persist the browser working copy and finance actions

**Files:**
- Create: `src/storage/working-copy.ts`, `src/storage/working-copy.test.ts`
- Create: `src/domain/finance-actions.ts`, `src/domain/finance-actions.test.ts`
- Create: `src/hooks/use-finance-workspace.ts`,
  `src/hooks/use-finance-workspace.test.tsx`

**Interfaces:**
- Consumes Tasks 2–3.
- Produces `useFinanceWorkspace(): { state, status, actions }`, with
  `isHydrated`, `isDirty`, and `lastExportedAt` status.

- [ ] **Step 1: Write failing fake-IndexedDB tests for empty, saved, cleared, and corrupted records**

`loadWorkingCopy(): Promise<WorkingCopy | null>` must discard only invalid
browser-local data and never invent financial state.

- [ ] **Step 2: Implement the minimal IndexedDB adapter**

Persist `{ state, lastExportedAt, updatedAt }`, never an imported file or
backup envelope.

- [ ] **Step 3: Write action tests and implement immutable mutations**

Cover settings, categories, accounts, subscriptions, values, adjustments,
payment/review statuses, import replacement, reset, and window advance.

- [ ] **Step 4: Implement the workspace hook, verify persistence tests, and commit**

`markExported()` clears the dirty indicator only after backup content builds.

```bash
git add src/storage src/hooks src/domain/finance-actions.ts
git commit -m "feat: persist local finance workspace"
```

### Task 5: Build the import-first workspace shell

**Files:**
- Create: `src/components/app/workspace-shell.tsx`,
  `src/components/app/import-screen.tsx`, `src/components/app/backup-menu.tsx`,
  `src/components/app/confirm-dialog.tsx`, `src/components/app/dirty-status.tsx`
- Create: `src/components/ui/button.tsx`, `src/components/ui/modal.tsx`,
  `src/components/ui/currency-field.tsx`, `src/components/ui/value-visibility-toggle.tsx`
- Modify: `src/app/page.tsx`, `src/app/globals.css`
- Test: `src/components/app/import-screen.test.tsx`,
  `src/components/app/backup-menu.test.tsx`

**Interfaces:**
- Consumes `useFinanceWorkspace` and the backup functions.
- Produces five-area desktop navigation plus safe import, export, and reset.

- [ ] **Step 1: Write failing tests for first import, invalid import, dirty replacement confirmation, export dirty clearing, and reset confirmation**

- [ ] **Step 2: Implement client-only File/Blob behavior and state replacement**

Use `cycle12-finance-backup-YYYY-MM-DD.c12f`; failed import leaves state and
dirty status intact.

- [ ] **Step 3: Implement sidebar, top backup status/actions, eye toggle, and responsive fallback**

Keep `Pagamentos` contextual, not a sixth primary navigation item.

- [ ] **Step 4: Verify keyboard navigation and commit**

```bash
git add src/app src/components
git commit -m "feat: add local backup workspace shell"
```

### Task 6: Deliver Resumo, Pagamentos, Planejar, and Cadastros

**Files:**
- Create: `src/features/summary/{summary-screen,summary-kpis,projection-table,history-panel}.tsx`
- Create: `src/features/payments/{payments-panel,payment-row}.tsx`
- Create: `src/features/planning/{planning-screen,monthly-value-grid,value-list-import,adjustment-dialog}.tsx`
- Create: `src/features/registrations/{registrations-screen,category-editor,account-editor,subscription-editor}.tsx`
- Test: matching `*.test.tsx` files in each feature folder

**Interfaces:**
- Consumes Tasks 2, 4, and 5.
- Produces complete editing/registration flows and current-month secondary
  payments flow for chart/settings screens.

- [ ] **Step 1: Write failing component tests for Resumo and Pagamentos**

Cover KPIs, masked values, projection totals, payment toggle, quick extra
balance, history tabs, adjustments, and account creation.

- [ ] **Step 2: Implement the approved desktop Resumo layout and contextual Pagamentos panel**

Use wide projections and readable history; preserve mobile finance behavior.

- [ ] **Step 3: Write failing tests, then implement Planejar**

Cover in-place twelve-month editing, pasted-list preview/replacement,
adjustments/installments, and current-month review.

- [ ] **Step 4: Write failing tests, then implement Cadastros**

Cover create/edit/delete/order of categories/accounts/subscriptions,
subscription group chips, `Outros`, confirmation, and frozen edit ordering.

- [ ] **Step 5: Verify feature tests and duplication gate, then commit**

Run: `npm run test -- src/features && npm run dup`

```bash
git add src/features
git commit -m "feat: add summary planning payments registrations"
```

### Task 7: Deliver Gráficos and Ajustes

**Files:**
- Create: `src/features/charts/{charts-screen,commitment-chart,category-distribution,monthly-balance,subscription-charts}.tsx`
- Create: `src/features/settings/{settings-screen,commitment-settings,window-settings}.tsx`
- Modify: `src/domain/chart-data.ts`, `src/components/app/backup-menu.tsx`
- Test: `src/domain/chart-data.test.ts`, matching chart/settings component tests

**Interfaces:**
- Consumes state/actions from Task 4 and content from Task 6.
- Produces read-only charts and complete browser-safe settings.

- [ ] **Step 1: Write failing chart-data tests and implement the derived views**

Cover visible-month commitment, categories, diverging balance, subscription
group totals, masking, and older history subscription fallback.

- [ ] **Step 2: Implement accessible charts using CSS/SVG before adding a dependency**

Every visual needs a text equivalent and same state as the editing screens.

- [ ] **Step 3: Write settings tests, then implement all settings except reminders and lock**

Cover salary, extra balance, visible count, thresholds, goal, window advance,
and data controls. Do not render placeholders for excluded features.

- [ ] **Step 4: Verify tests, mobile-style derived totals, and commit**

```bash
git add src/features/charts src/features/settings src/domain/chart-data.ts
git commit -m "feat: add charts and settings"
```

### Task 8: Prove cross-product compatibility and close the release

**Files:**
- Create: `src/domain/mobile-compatibility.test.ts`,
  `docs/quality/backup-compatibility.md`
- Modify: `README.md`, `docs/app-context.md`,
  `docs/superpowers/specs/2026-10-27-cycle12-finance-web-design.md`

**Interfaces:**
- Consumes every feature from Tasks 1–7.
- Produces recorded evidence that web exports match the mobile backup contract.

- [ ] **Step 1: Write cross-product conformance tests**

Parse web-exported synthetic backups through a faithful copy of the mobile
validator behavior; cover stored concepts, supported omissions, hash tampering,
and future-version rejection.

- [ ] **Step 2: Run manual acceptance flows**

First import; restart; unexported edits; guarded replacement; export/reimport;
reset; every primary area; keyboard navigation; and values hidden.

- [ ] **Step 3: Run the full quality gate and update completion documentation**

Run: `npm run check && npm run dup && npm run build`

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "docs: record web compatibility validation"
```

## Self-review

- **Spec coverage:** Tasks 3–5 cover backup safety/persistence/navigation;
  Tasks 6–7 cover every requested mobile workflow except the explicit
  exclusions; Task 8 proves compatibility and documents the result.
- **Step scan:** Every task has exact file scopes, interfaces, a failing-test
  step, minimal implementation boundary, verification, and commit.
- **Type consistency:** `FinanceState` flows from Task 2 to backup (Task 3),
  workspace (Task 4), shell (Task 5), and all features (Tasks 6–7).
- **Review focus:** Each listed failure mode is assigned to a specific tested
  task.
- **Proportion:** The plan fixes contracts and safety outcomes without
  transcribing component bodies or style declarations.
