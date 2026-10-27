# Task 004-02: Substituição segura de backup

Status: completed.

## Result

- The workspace keeps its current browser copy visible when the user starts an
  import.
- The selected replacement is validated before confirmation.
- The user must explicitly choose `Substituir dados atuais`; cancelling leaves
  the existing data unchanged.

## Evidence

- Playwright test `keeps local work until a replacement import is confirmed`
  passed.
- The export/reimport journey was updated to confirm replacement and passed.
