# Cycle12 Finance Web

## Project

This repository will contain the local-first web companion for Cycle12 Finance.
It lets one person import a `.c12f` backup from the mobile app, work with the
same finance data on a larger screen, keep that work in the browser, and export
an app-compatible backup deliberately.

## Core constraints

- Use Next.js and TypeScript.
- Keep the app local-first: no backend, account, authentication, cloud sync,
  paid service, browser reminders, or access lock.
- Never put an imported finance backup or an API token in source control.
- Imported data must stay in the browser unless the user explicitly downloads
  an exported `.c12f` file.
- Keep the mobile `.c12f` format, validation, and canonical SHA-256 integrity
  contract compatible with the mobile app.
- Do not add dependencies unless a platform API or installed package cannot
  safely meet the need.

## Required workflow

1. Read `CLAUDE.md`, `docs/app-context.md`, and relevant files under
   `docs/standards/`.
2. Read the active approved design under `docs/superpowers/specs/`.
3. Write an implementation plan under `docs/superpowers/plans/`.
4. Break the plan into approved tasks under `docs/tasks/`.
5. Implement one task at a time.
6. Validate and update docs in the same task.

## Validation

When the project exists, run the available Biome, Knip, typecheck, unit tests,
and production build before claiming a spec is complete.
