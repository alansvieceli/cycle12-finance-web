# Cycle12 Finance Web - Design

## Intent

Create a standalone Next.js desktop web companion for the existing Cycle12
Finance mobile app. It gives the same single-user finance workflow a spacious,
computer-oriented interface without changing the product's local-first model.
The owner manually transfers data with app-compatible `.c12f` backup files.

## Goals

- Import a valid Cycle12 `.c12f` backup from disk.
- Persist the imported and subsequently edited working copy in the same
  browser between sessions.
- Export a valid, fresh `.c12f` backup that the mobile app can restore.
- Reach functional parity with the mobile app for finance data and workflows:
  summary, charts, monthly planning, categories, account items, subscriptions,
  payment statuses, history, finance settings, backup import/export/reset, and
  session-only value masking.
- Make desktop-specific work materially better through wide month tables,
  bulk-friendly editing, and simultaneous visibility of accounts, categories,
  and months.
- Preserve the mobile app's finance calculations and meaning of every stored
  field.

## Non-goals

- Browser reminders or notification permissions.
- Browser access lock, biometric lock, account login, or user management.
- Backend, remote database, cloud sync, or automatic synchronization with the
  mobile app.
- AI analysis, provider tokens, chat, or any OpenAI/Anthropic integration.
  That is a later, independent project.
- Bank, credit-card, or financial-institution integrations.
- Changing the `.c12f` schema merely for the web app.

## User experience

### Approved desktop visual reference

The desktop `Resumo` visual reference is
`docs/designs/cycle12-finance-web-workspace-approved.png`. It establishes the
dark desktop layout, persistent left navigation, backup actions in the top
bar, KPI cards, projection, category distribution, and current-month account
table. Those visible areas must use real finance state when implemented.

### Start and local working copy

On the first visit, the user sees a focused import screen explaining that the
web app works from a Cycle12 backup. After a successful import, the app writes
the validated finance state into browser-local persistent storage and opens the
main workspace.

On later visits, the last working copy opens automatically. A visible status
states whether the current working copy has changes that have not yet been
exported. The user can replace it by importing another backup, after confirming
when local changes would be lost. Reset clears only the browser's local working
copy after confirmation.

### Navigation and feature parity

The workspace has these primary areas, matching the mobile product's terms and
meaning:

- **Resumo:** current-month balance, commitment, paid/pending values, account
  balance, due information, projections, salary allocation, trends, goal
  status, history, and quick extra-income addition.
- **Gráficos:** visible-month commitment, category distribution, diverging
  monthly balance, and subscription charts by group and by subscription.
- **Planejar:** select an account, view and edit its 12 monthly values, paste a
  value list, make additions/subtractions including installments, and review
  the current-month value.
- **Cadastros:** create, edit, order, and delete categories, accounts, and
  subscriptions, including subscription groups.
- **Ajustes:** salary, current-month extra balance, visible-month count,
  commitment thresholds and goal, rolling-window advance, import/export/reset,
  and app information. Reminder and lock controls do not appear.
- **Pagamentos:** a secondary current-month view reached from Resumo for paid
  status, account creation with current-month value, and account adjustment.

The web UI may lay the same content out differently when the larger screen
makes it clearer; it must not change finance behavior. Monetary fields retain
the Brazilian Portuguese formatting and safety rules of the mobile app.

### File compatibility

Import accepts only `.c12f` content that passes the mobile format, version,
source-app, SHA-256 integrity, data-shape, and reference validation rules.
The web app shows an actionable validation error and keeps the current browser
working copy intact when import fails.

Export builds the same backup envelope, deterministically canonicalizes the
payload, calculates a SHA-256 integrity hash in the browser, and downloads a
new `.c12f` file. The filename follows the mobile convention
`cycle12-finance-backup-YYYY-MM-DD.c12f`.

## Data model and calculations

The persisted working copy is the normalized `FinanceState`, not the imported
backup envelope. It contains settings, categories, account items,
subscriptions, monthly values, payment statuses, and month history. The export
operation creates the envelope afresh.

The web implementation must preserve the mobile model's important rules:

- rolling 12-month window and automatic/manual advancement;
- category propagation (`fixed`, `zero`, and `installment`);
- current-month extra balance resets when the window advances;
- payment/review states belong to a month and leave with it;
- subscriptions are informational and do not double-count in expenses,
  commitment, or balance;
- history keeps at most twelve past-month snapshots;
- category/account ordering and value-masking behavior remain consistent.

## Technical design

### Stack

- Next.js App Router and TypeScript with strict mode.
- React for the client-side finance workspace.
- Biome, Knip, jscpd, and Husky/lint-staged, matching the mobile app's quality
  baseline and adapted for Next.js entry points.
- Browser IndexedDB for the local working copy and dirty/exported state.
- Browser File/Blob APIs for import and download.
- Web Crypto `crypto.subtle` for SHA-256.

### Boundaries

All finance state and file operations live on the client. The project does not
use API routes, server actions, server-side persistence, or secrets. Pure
domain code is independent of Next.js and holds types, calculations, backup
validation, canonical JSON serialization, and migrations.

Initially, the required mobile domain behavior is ported as focused TypeScript
modules with synthetic conformance fixtures. Do not refactor the established
mobile app into a monorepo/shared package as part of this project; that would
be a separate migration with avoidable risk. Any later shared package must
prove backup and calculation compatibility in both apps first.

## Safety and recovery

- Imported finance data never leaves the browser through this product.
- No real backup file is committed, logged, or used as a repository fixture.
- Invalid imports never replace the local working copy.
- Destructive replacement and reset actions require a confirmation that names
  what will be lost.
- Browser data can disappear when site data is cleared; the UI makes export
  explicit and warns about unexported changes.

## Testing and validation

- Unit-test calculations, migration/normalization, canonical serialization,
  SHA-256 output, import rejection, and exported-file round trips.
- Use synthetic `.c12f` fixtures only, including a tampered-hash fixture and
  older backups that omit supported optional fields.
- Test key user flows: first import, reopening the saved working copy,
  importing over dirty work, export after editing, and reset.
- Before completion run the project's available formatter/lint, TypeScript,
  unit tests with coverage, Knip (including production mode), duplicate-code
  check, and production build. Test the import/export round trip against the
  mobile validation implementation before claiming compatibility.

## Decisions made by the builder

- IndexedDB is the default persistence mechanism because it avoids a new
  dependency and is suited to a persistent structured local working copy.
- Desktop layout favors tables and dense but accessible editing instead of
  duplicating every mobile layout.
- The UI is in Brazilian Portuguese and preserves existing Cycle12 wording
  where the feature is equivalent.

## Acceptance criteria

- A valid mobile `.c12f` backup imports without data loss and reopens after a
  browser restart.
- Importing a malformed, unsupported, tampered, or internally inconsistent
  backup fails without replacing local work.
- Every stored finance concept available in the mobile app can be viewed and
  edited in the web app, except browser reminders and an access lock.
- All core calculations and the rolling window have the same outcomes as the
  mobile app for the same finance state.
- Exported files pass the mobile backup validator and restore successfully in
  the mobile app.
- The interface shows whether edits have not been exported.
- The project has no backend, authentication, paid service, cloud sync, AI, or
  browser notification feature.
