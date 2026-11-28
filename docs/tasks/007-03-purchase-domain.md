# 007-03 — Purchase domain module

Status: approved by the user on 2026-11-27.

Design: `docs/superpowers/specs/2026-11-27-quick-purchase-design.md`
Plan: `docs/superpowers/plans/2026-11-27-quick-purchase.md`, Task 3.

## Result

Done. Added `src/domain/purchase.ts` and `src/domain/purchase.test.ts` with the
contract from the brief, plus `exceedsExtraBalance` / `subtractExtraBalance`
(cents comparison).

- RED: `npx vitest run src/domain/purchase.test.ts` failed (module `./purchase` missing).
- GREEN: 13/13 tests pass; full `npm test`: 17 files, 67 tests pass.
- `npm run typecheck` and `npm run knip` pass.
- `npm run biome:ci` reports one pre-existing format error in
  `docs/superpowers/plans/2026-11-27-quick-purchase.md` (not part of this task).
