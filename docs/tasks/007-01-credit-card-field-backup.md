# 007-01 — Credit card field in types and backup

Status: approved by the user on 2026-11-27.

Design: `docs/superpowers/specs/2026-11-27-quick-purchase-design.md`
Plan: `docs/superpowers/plans/2026-11-27-quick-purchase.md`, Task 1.

## Result

Done on 2026-11-27.

- Added `Category.isCreditCard?: boolean` in `src/domain/types.ts`.
- `validateCategories` in `src/domain/backup.ts` keeps the mark only when it is
  exactly `true`; any other value becomes `undefined`.
- Tests: three new cases in `backup.test.ts` (round trip, absent mark, non-true
  mark) and `isCreditCard: true` on the `mobile-compatibility.test.ts` fixture.
- RED: round-trip test failed (received undefined) before the change. GREEN:
  `npx vitest run` on both files passes; full `npm test` 57/57; typecheck clean.
- `biome ci` reports one format error in
  `docs/superpowers/plans/2026-11-27-quick-purchase.md`, present before this task
  and left untouched.
