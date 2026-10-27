# Final Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans task-by-task with TDD. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Close the remaining functional gaps between Cycle12 Finance Web and the mobile app while preserving the compatible, local-first backup contract.

**Architecture:** Keep financial mutations in focused `src/domain` helpers; screens only dispatch them through `useFinanceWorkspace`. Extend the existing desktop components instead of adding dependencies or routes.

**Tech Stack:** Next.js, React, TypeScript, Vitest, Playwright, IndexedDB.

**Spec:** `docs/superpowers/specs/2026-10-27-cycle12-finance-web-design.md`

## Global Constraints

- No backend, accounts, cloud sync, reminders, access lock, AI, or dependencies.
- Imported data remains browser-local; destructive actions require confirmation.
- Preserve mobile meanings, `.c12f` validation/hash compatibility, and Brazilian Portuguese copy.
- Each user mutation receives a focused test and E2E coverage where practical.

## Review Focus

- Category edits must preserve monthly values and payment statuses.
- Account/subscription ordering cannot change unrelated records.
- History must show imported snapshots without altering them.
- Payment shortcuts must persist both account data and current-month amount.
- Export after every new mutation must remain re-importable.

### Task 1: Complete registrations

**Files:** `src/domain/registrations.ts`, `src/components/app/registrations-screen.tsx`, tests and `e2e/backup-import.spec.ts`.

- [x] Write failing unit/E2E tests for category color/installment end date and account/subscription ordering.
- [x] Implement minimal immutable mutations and desktop controls.
- [x] Verify focused tests, full unit suite, and commit.

### Task 2: Complete Summary history and indicators

**Files:** `src/components/app/workspace-shell.tsx`, summary/domain tests and E2E fixture.

- [x] Write failing E2E for imported month history, goal/commitment and salary allocation display.
- [x] Render read-only history and derived indicators from live `FinanceState`.
- [x] Verify focused/full tests and commit.

### Task 3: Finish contextual payments

**Files:** `src/components/app/payments-screen.tsx`, `src/domain/registrations.ts`, `src/domain/monthly-values.ts`, E2E.

- [x] Write failing E2E for account creation with a current-month value and direct adjustment.
- [x] Implement the smallest accessible form using existing domain helpers.
- [x] Verify persistence after reload and commit.

### Task 4: Release evidence

**Files:** `src/domain/mobile-compatibility.test.ts`, `e2e/release-acceptance.spec.ts`, `docs/quality/backup-compatibility.md`, `README.md`.

- [ ] Add synthetic conformance and one end-to-end release journey.
- [ ] Run `npm run check && npm run dup && npm run build`.
- [ ] Record the exact evidence and commit.
