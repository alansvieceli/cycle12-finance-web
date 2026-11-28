# 007-02 — Credit card checkbox and warning in Cadastros

Status: approved by the user on 2026-11-27.

Design: `docs/superpowers/specs/2026-11-27-quick-purchase-design.md`
Plan: `docs/superpowers/plans/2026-11-27-quick-purchase.md`, Task 2.

## Result

Done. `updateCategory` accepts `isCreditCard` and stores only `true` (otherwise
`undefined`). Cadastros category rows have a "Cartão de crédito" column
(native checkbox, `aria-label="Cartão de crédito <nome>"`) and a row-wide
`p.summary-note` warning shown only while checked and propagation is not Zerar.
Tests: registrations.test.ts and new registrations-screen.test.tsx (RED then
GREEN). typecheck, biome:ci, knip and full test (61 tests) pass.
