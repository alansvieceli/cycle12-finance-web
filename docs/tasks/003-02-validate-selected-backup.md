# Task 003-02: Validate the selected backup

Status: approved by the user's request to make the selected `.c12f` file take
effect.

## Scope

- Read the selected file in the browser.
- Validate its format, canonical SHA-256 integrity, and finance-state
  references using the mobile validator as the compatibility reference.
- Show a success summary or an actionable error without treating invalid data
  as imported.

## Non-goals

- Browser persistence, export, or the full finance workspace.

## Validation

- Add focused backup-domain and file-selection UI tests.
- Run the complete project quality gate and production build.

## Result

- The browser reads the selected `.c12f` content and validates the same backup
  envelope, canonical SHA-256 hash, finance references, and supported legacy
  fields accepted by the mobile app.
- Invalid files show a specific message and are not retained as working data.
- A valid file reports the number of categories and accounts found. Browser
  persistence and the full workspace remain out of scope for this task.
- `npm run check`, `npm run dup`, and `npm run build` pass (35 tests; domain
  coverage: 91.10% statements and 82.37% branches).

## E2E coverage

- Chromium verifies the native selector, valid backup transition to `Resumo`,
  malformed-content rejection, and SHA-256 integrity rejection using only
  in-memory synthetic fixtures.
