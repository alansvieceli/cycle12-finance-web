# 007-04 — Nova compra panel, E2E and docs

Status: approved by the user on 2026-11-27.

Design: `docs/superpowers/specs/2026-11-27-quick-purchase-design.md`
Plan: `docs/superpowers/plans/2026-11-27-quick-purchase.md`, Task 4.

## Result

Done. Added `src/components/app/quick-purchase-panel.tsx` (+ test) and wired it
into `workspace-shell.tsx` next to `Renda extra do mês` in one
`summary-charts` row. Money logic comes from `src/domain/purchase.ts`.

- Amount parsing moved to `parseEditableAmount` in `src/domain/formatters.ts`
  (was a private helper in `planning-screen.tsx`); Planejar, `saveExtraIncome`
  and the panel all use it. An unparsable amount shows `Informe um valor
  válido.` and disables `Lançar compra`.
- The `Renda extra do mês` input now shows `formatEditableAmount` (`300,00`)
  instead of `String(balance)`, because `499.5` would be re-saved as 4995 by
  the Brazilian parser. A 0 balance shows an empty field.
- E2E `registers card and renda extra purchases` added; `createValidBackup`
  takes an optional data override.
- RED: `npx vitest run src/components/app/quick-purchase-panel.test.tsx` failed
  (module missing). GREEN: 9/9.
- `npm run check`: Biome, typecheck, 84 unit tests (19 files, domain coverage
  92.25% statements / 83.23% branches), Knip, Knip production and 32 Playwright
  tests pass. `npm run dup`: 0.72%. `npm run build` passes.
- Next.js 16.4.3 prints a security advisory that stops the first build of a
  session; retrying continues. Upgrade not done here.
