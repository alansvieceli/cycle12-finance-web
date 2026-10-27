# Spec Completion Policy

Before closing a spec, run the full quality gate defined by the project scripts:
Biome CI, formatting check, TypeScript, unit tests with coverage, Knip,
production Knip, duplicate-code check, and `next build`.

Domain code under `src/domain/` must maintain at least 80% coverage for
statements, branches, functions, and lines. A failing check means the spec is
not complete; fix it or record a narrowly approved exception.
