# Task 003-01: Wire the backup file picker

Status: approved by the user's request to fix the non-functional web import
button.

## Scope

- Replace the static import button with an accessible native file input.
- Accept `.c12f` files and show the selected filename.
- Do not parse, persist, or claim to import the file before the backup
  validation task is implemented.

## Validation

- Add a component test for the accepted extension and selected-file feedback.
- Run the project checks relevant to this UI change.

## Result

- The visible import control is now an accessible native file input accepting
  `.c12f`; selecting a file displays its name without reading its content.
- `npm run check`, `npm run dup`, and `npm run build` pass.
