# Workspace Shell Implementation Plan

> **For agentic workers:** Use TDD and execute this plan task-by-task.

**Goal:** Implement the approved desktop mockup as the real application shell.

**Architecture:** `WorkspaceShell` consumes the hydrated workspace hook and
coordinates route-local feature screens. **Visual reference:**
`docs/designs/cycle12-finance-web-workspace-approved.png`.

### Task 1: Shell and navigation

- [ ] Build the persistent sidebar, top status/actions, value masking, and
  accessible primary navigation with live workspace state.
- [ ] Replace all temporary summary markup.
- [ ] E2E: import, keyboard navigation, active area, persisted dirty status.

### Task 2: Backup controls and visual verification

- [ ] Implement functional import, export, reset, and guarded replacement UI.
- [ ] Capture a synthetic-data screenshot and compare it to the approved mockup.
- [ ] E2E: import/replace/reset confirmation and no dead controls.

**Acceptance:** no mock-only control remains; only implemented areas are
navigable; all shell actions have state changes and E2E coverage.
