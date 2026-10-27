# Code Quality Tooling Standard

## Biome

The web project uses Biome for formatting, linting, import organization, and
safe code actions. The initial `biome.json` must retain the mobile app's
quality baseline where it applies:

- Biome 2 schema.
- Git-ignore integration.
- 2-space indentation, LF endings, 88-character line width.
- Single quotes, semicolons, and trailing commas for JavaScript/TypeScript.
- Recommended project and React lint domains.

Run `npm run biome:ci` in validation. Developers may use `npm run fix` for
safe automatic formatting and import organization, then review the diff.

## Knip

The web project uses Knip to catch unused files, exports, dependencies, and
configuration. Its initial config must match the Next.js entry points and
exclude test setup/fixtures only when they are intentionally discovered by the
test runner.

The pure modules under `src/domain/` are public application contracts: backup,
storage, and UI layers consume different portions as they are introduced, so
they are declared Knip entry points rather than ignored as unused files.

Run both `npm run knip` and `npm run knip:production` before closing a spec.
Every ignored Knip finding needs a documented, specific reason; do not mute
the entire category.

## Validation commands

Run `npm run check` for Biome, TypeScript, coverage, both Knip modes, and the
Playwright E2E suite. Run `npm run dup` and `npm run build` alongside it before
closing a spec.

## Git hooks

The setup task should reuse Husky, lint-staged, and the same semantic commit
format as the mobile app: `type: message`. The accepted types are `feat`,
`fix`, `docs`, `test`, `build`, `perf`, `style`, `refactor`, `chore`, `ci`,
`raw`, `cleanup`, and `remove`.
