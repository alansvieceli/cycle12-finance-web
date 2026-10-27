# Next.js Standard

## Architecture

- Default to Server Components; mark only browser-interactive UI as client
  components.
- Keep finance state, backup file APIs, IndexedDB, browser downloads, and
  `crypto.subtle` behind client-only boundaries. They must never execute during
  server rendering.
- Keep domain calculations, validation, canonical serialization, and types
  framework-independent under `src/domain/` so they can be unit-tested without
  React or Next.js.
- Prefer the browser platform before adding a dependency. In particular, use
  `crypto.subtle` for SHA-256, IndexedDB for the local working copy, and the
  File/Blob APIs for `.c12f` import/export unless a concrete compatibility gap
  requires otherwise.

## Data and privacy

- Never add finance data, `.c12f` files, tokens, or browser database dumps to
  the repository, fixtures, logs, analytics, or error reports.
- Treat import as destructive replacement of the browser working copy: require
  confirmation when it would discard unsaved local changes.
- Show a persistent, clear indication when local changes have not been
  exported.
- Validate before saving an import and validate again before exporting.

## Next.js practices

- Use the App Router and TypeScript strict mode.
- Use route-local loading and error boundaries where they improve the import,
  export, and finance workflows.
- Avoid server actions and API routes for finance data; this project has no
  backend.
- Keep environment variables free of secrets. There are no `NEXT_PUBLIC_*`
  secrets: any value with that prefix reaches the browser bundle.
- Use accessible native controls or correctly labelled custom controls; every
  action that changes or discards data must be keyboard reachable.

## Quality

- Add focused unit tests for every new calculation, backup validation path, and
  data migration.
- Keep visual components free of financial business rules.
- Prefer small, named components over a generic component framework.
