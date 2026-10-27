# Release Compatibility Implementation Plan

> **For agentic workers:** Use TDD and execute this plan task-by-task.

**Goal:** Prove that the finished web companion is visually complete and
compatible with the mobile backup contract.

### Task 1: Cross-product conformance

- [ ] Add synthetic round-trip fixtures spanning every stored finance concept,
  supported old-field omissions, invalid references, future version, and hash
  tampering.
- [ ] Validate web exports with the mobile validator behavior.

### Task 2: Release journey

- [ ] Add one E2E journey: import → Summary → Payments → Planning →
  Registrations → Charts → Settings → export → reimport → reset.
- [ ] Verify keyboard flow and approved mockup screenshot with synthetic data.
- [ ] Run full quality gates and document scope/exclusions/browser-data risk.

**Acceptance:** no placeholder or untested supported flow remains; mobile can
restore the web export; all quality gates pass.
