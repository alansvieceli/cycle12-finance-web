# Browser E2E Validation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prove the implemented backup-selection and validation workflow in a
real Chromium browser before it is considered complete.

**Architecture:** Add Playwright as the browser-test runner. It starts the
production Next.js server, uploads only in-memory synthetic `.c12f` fixtures,
and asserts the user-visible result rather than component state. E2E tests run
separately from Vitest and become an explicit completion gate alongside the
existing checks and build.

**Tech Stack:** Playwright Test, Chromium, Next.js production server,
TypeScript.

**Spec:** `docs/superpowers/specs/2026-10-27-cycle12-finance-web-design.md`

## Global Constraints

- Never use the user's actual backup in an automated test, browser artifact,
  log, or source control; construct fixtures in memory.
- Tests must use the native file input through its accessible label, not call
  React handlers or mock `File.text`.
- Keep the app local-first: no network request, backend, account, token, or
  cloud service is introduced for testing.
- A flow is only listed as E2E-covered after the browser test passes. Future
  persistence, export, and finance-workspace flows require their own E2E tests
  before completion.

## Review Focus

- A real browser can select a valid `.c12f` and sees a validation success
  summary — Task 2.
- A malformed file is rejected with a useful error and does not show success —
  Task 2.
- A tampered, otherwise well-formed file is rejected by the SHA-256 check —
  Task 2.
- The selector remains keyboard-reachable and exposes the `.c12f` acceptance
  constraint — Task 2.
- E2E failures provide a trace and screenshot for diagnosis without including
  uploaded backup content — Task 1.

### Task 1: Add a production-like browser test runner

**Files:**
- Create: `playwright.config.ts`
- Create: `e2e/backup-import.spec.ts`
- Modify: `package.json`, `.gitignore`, `README.md`, `docs/standards/code-quality-tooling.md`
- Test: `e2e/backup-import.spec.ts`

**Interfaces:**
- Produces `npm run test:e2e`, which builds/serves the Next.js app through
  Playwright's `webServer` configuration and runs Chromium tests at a fixed
  local URL.
- Produces ignored `playwright-report/` and `test-results/` diagnostic output.

- [x] **Step 1: Write the failing Playwright smoke test**

Assert that `/` exposes the import heading and a keyboard-focusable input
labelled `Selecionar arquivo .c12f` with `accept=".c12f"`.

- [x] **Step 2: Run the E2E command and verify it fails because Playwright is absent**

Run: `npm run test:e2e`

Expected: FAIL because the script/configuration does not exist.

- [x] **Step 3: Add Playwright configuration and scripts**

Install only `@playwright/test` as a development dependency. Configure one
Chromium project, `baseURL`, a Next production `webServer`, CI-only retries,
and traces/screenshots only on failure. Add generated artifact folders to
`.gitignore` and document `npm run test:e2e`.

- [x] **Step 4: Run the smoke test and verify it passes in Chromium**

Run: `npm run test:e2e -- e2e/backup-import.spec.ts`

Expected: PASS with a real browser and no user backup fixture.

### Task 2: Cover each implemented backup-file outcome end-to-end

**Files:**
- Modify: `e2e/backup-import.spec.ts`
- Modify: `docs/tasks/003-02-validate-selected-backup.md`
- Test: `e2e/backup-import.spec.ts`

**Interfaces:**
- Consumes: `getByLabel('Selecionar arquivo .c12f').setInputFiles(...)`.
- Produces: browser proof for valid, malformed, and tampered backup outcomes.

- [x] **Step 1: Write valid-upload E2E test**

Create the exact valid envelope in memory, calculate its canonical test hash,
upload it through the labeled input, and assert the selected filename plus
`Backup válido: 1 categorias e 1 contas encontradas.`

- [x] **Step 2: Run the valid-upload test against the implemented import flow**

Run: `npm run test:e2e -- e2e/backup-import.spec.ts -g "valid backup"`

Expected: FAIL until the fixture builder and browser assertion exist.

- [x] **Step 3: Add malformed and tampered upload tests**

Use in-memory buffers only. Assert malformed content reports JSON validation
failure; assert a changed valid envelope reports integrity failure; neither
test may observe a success summary.

- [x] **Step 4: Run all browser outcomes and update the coverage record**

Run: `npm run test:e2e`

Expected: PASS for selection, valid upload, malformed upload, and tampered
upload. Record the exact covered flows and explicit non-covered future flows
in Task 003-02.

- [x] **Step 5: Run the complete quality gate and record the result**

Run: `npm run check && npm run dup && npm run build && npm run test:e2e`

```bash
git add package.json package-lock.json playwright.config.ts e2e .gitignore README.md docs
git commit -m "test: add browser backup import coverage"
```

## Self-review

- **Spec coverage:** Tests the currently implemented first-import boundary:
  native file choice, validation, integrity rejection, and visible feedback.
  Persistence, guarded replacement, export, reset, and finance screens do not
  exist yet, so they are intentionally not claimed as tested.
- **Step scan:** Every task has a failing test, a failure observation, one
  implementation boundary, a pass observation, and a closing validation.
- **Type consistency:** Playwright accesses only accessible UI labels and
  visible feedback; it has no dependency on React component internals.
- **Review Focus:** Each listed failure mode maps to a browser assertion in
  Task 1 or Task 2.
- **Proportion:** Two dependent tasks add a single focused E2E suite and no
  product behavior.
