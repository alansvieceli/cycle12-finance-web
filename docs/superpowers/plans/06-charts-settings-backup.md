# Charts, Settings, and Backup Implementation Plan

> **For agentic workers:** Use TDD and execute this plan task-by-task.

**Goal:** Complete derived visualizations, finance settings, and browser-safe
backup management.

### Task 1: Charts

- [ ] Test visible-month commitment, categories, balance, subscription group,
  masking, and historical fallback data.
- [ ] Implement accessible CSS/SVG charts with text equivalents.
- [ ] E2E: planning/registration edits update chart views after reload.

### Task 2: Settings and backup

- [ ] Test salary, extra balance, months, thresholds, goal, rolling advance,
  reset, canonical export, and import replacement.
- [ ] Implement all settings except reminders/access lock and download backup.
- [ ] E2E: settings → chart/Summary reflection → export/reimport → reset.

**Acceptance:** every setting is persistent; exported `.c12f` is validated;
all backup boundaries reject invalid data safely.
