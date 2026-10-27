# App Context - Cycle12 Finance Web

## Product

Cycle12 Finance Web is a local-first desktop browser companion for Cycle12
Finance. It opens a backup exported from the mobile app, provides the same
finance workflows on a larger screen, persists the working copy in the browser,
and exports an app-compatible backup when the user chooses.

## User and data flow

The intended user is the owner of the mobile Cycle12 Finance data. They import
a `.c12f` file, plan or edit their data in the browser, then download a newly
generated `.c12f` file and restore it in the mobile app.

The browser keeps a working copy locally between sessions. It does not create
an account, synchronize with the phone, upload data, or contact any backend.
The browser copy can be lost if the user clears browser site data, so exporting
an updated backup remains an explicit, important action.

## Scope

The web app aims for functional parity with the mobile app for summary,
charts, planning, registrations, settings, payment tracking, history, and
backup management. Browser reminders and an access lock are explicitly out of
scope.

## Data compatibility

The import and export boundary is the Cycle12 `.c12f` backup envelope. A valid
file has the expected format/version, source app identity, canonical SHA-256
integrity hash, and internally consistent finance state. The web app must not
silently accept an invalid backup or export a file that the mobile app cannot
restore.

## Technology

- Next.js and TypeScript.
- Browser platform APIs for local persistence and file import/export.
- No server-side finance data handling.
