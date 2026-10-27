# Task 003-03: Open the workspace after a valid import

Status: approved by the user's request to advance after selecting a valid
backup.

## Scope

- Keep the validated `FinanceState` in the client session.
- Replace the import screen with a basic workspace summary immediately after a
  valid backup is selected.
- Provide an action to return to the import screen and choose another backup.

## Non-goals

- IndexedDB persistence, export, finance editing, and full navigation.

## Validation

- Add a component test that uploads a valid synthetic backup and reaches the
  workspace heading.
- Browser E2E coverage follows in the approved E2E plan.

## Result

- A valid backup now opens `Resumo` immediately in the current browser session
  and displays imported category/account counts plus the monthly salary.
- The user can return to the import screen to choose another backup.
