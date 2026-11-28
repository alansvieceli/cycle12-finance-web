# Quick Purchase - Web Design

## Intent

Bring the mobile app's quick purchase (mobile spec
`cycle12-finance-app/docs/specs/052-quick-purchase.md`) to the web companion:
type a purchase total, pay it with a credit card (current or next invoice, with
installments) or with the current month's extra income, and see the values
update. The mobile spec is the source of truth for behavior; this document
covers only what is specific to the web app.

**Prerequisite:** mobile spec 052 is merged in the mobile repo first, so the
mobile backup validator keeps `isCreditCard` and the web mobile-compatibility
test (which imports the sibling mobile source) can pass. The user installs the
new APK before relying on the mark; older phone builds silently drop it.

## Behavior (same as mobile)

- `Category.isCreditCard?: boolean`; only `true` is stored, unmarked = absent.
- Card options = account items of categories with `isCreditCard === true`.
- Invoice `Atual` (window start month) only when that account's current month
  payment status is not paid; `Próxima` = next month, always available.
- Installments 1 up to the months left in the 12-month window from the invoice
  month. Total split in cents; remainder on the first installment.
- `Renda extra`: single payment, subtracts from
  `settings.currentMonthExtraBalance`, blocked when greater than it.
- Marking a non-`zero` category as credit card shows the warning `Parcelas de
  compras podem ser copiadas para meses futuros. Use propagação Zerar para
  cartões.`; propagation is never changed automatically.
- No purchase list, history, or undo.

## Web changes

- **Types and backup** (`src/domain/types.ts`, `src/domain/backup.ts`): add the
  field; `validateCategories` keeps it only when `true`. Export already writes
  the state as is.
- **Mobile compatibility test** (`src/domain/mobile-compatibility.test.ts`):
  include a category with `isCreditCard: true` and assert the mobile validator
  restores it.
- **Registrations** (`src/components/app/registrations-screen.tsx`,
  `src/domain/registrations.ts`): add a `Cartão de crédito` checkbox to each
  category row (see Layout); `updateCategory` accepts the field.
- **Purchase helper**: a pure, tested domain module (for example
  `src/domain/purchase.ts`) that splits the total and returns the target
  months. Reuse `adjustMonthlyValue`/`setMonthlyValueAmount` in
  `src/domain/monthly-values.ts` for writing values, and
  `isAccountItemPaid` in `src/domain/calculations.ts` for the paid check.
- **Resumo** (`src/components/app/workspace-shell.tsx`): a `Nova compra`
  panel next to `Renda extra do mês` (see Layout), with the same fields and
  copy as the mobile modal (`Valor da compra`, `Pagar com`, `Cartão`, `Fatura`,
  `Parcelas`, `Lançar compra`, and the same hint/error messages). Keep the
  local `extraIncome` input in sync after a renda extra purchase.
- **Docs**: update `docs/app-context.md` (Resumo, Cadastros) and add tasks under
  `docs/tasks/`.

## Approaches considered

Same as the mobile spec: port the small split helper into the web domain and
reuse existing monthly value and extra income code (chosen). A shared package
and a Planejar pre-fill were rejected for the same reasons.

## Validation

Biome, Knip, typecheck, unit tests (helper, backup round trip, mobile
compatibility), an E2E covering a card purchase with installments and a renda
extra purchase surviving a reload, and the production build.

## Layout

Reuse existing controls and classes from `src/app/globals.css`; no new
component. The web `Resumo` already edits `Renda extra do mês` inline in a
panel instead of the mobile modal, and `import-dialog` is used only for
confirmations, so `Nova compra` is an inline panel, not a dialog.

### Resumo - `Nova compra` panel

- Wrap the existing `Renda extra do mês` panel and the new panel in one
  `summary-charts` row (`Renda extra do mês` first, `Nova compra` second); it
  already stacks to one column below 1100px.
- `<section aria-labelledby="quick-purchase-title" className="summary-panel">`
  with `<h2>Nova compra</h2>`, then, top to bottom:
  1. `Valor da compra`: a `label.field` around a text input with
     `inputMode="decimal"`, parsed like `saveExtraIncome` (same input as
     `Renda extra do mês`).
  2. `Pagar com`: a `div.field` with the label text and a
     `<fieldset aria-label="Pagar com" className="segmented">` of
     `aria-pressed` buttons `Cartão de crédito | Renda extra`, as in the
     `Cadastros` section switch. With no card, the `Cartão de crédito` button
     is `disabled` (existing `button:disabled` style) and the hint below shows.
  3. Card only: `Cartão` as a `label.field` with a `select`, as `Conta` in
     `Planejar`.
  4. Card only: `Fatura` as a second `div.field` + `segmented` fieldset with
     `Atual · <mês>` and `Próxima · <mês>`; hide the `Atual` button when it is
     not available. Month text from `formatMonthLabel`.
  5. A `toolbar` row: card only, the `Parcelas` `input type="number"`
     (`aria-label="Parcelas"`, `min="1"`, `max` = months left; the toolbar
     already sizes number inputs to 90px, as in `Planejar`) followed by the
     preview `<span className="summary-note">3x de R$ 780,15</span>` built with
     the shell's `formatCurrency` (`maskCurrency`, so it shows `R$ ••••` when
     values are hidden); then `button.primary` `Lançar compra`.
- Hint `Marque uma categoria como cartão de crédito para lançar compras no
  cartão.` as `p.summary-note` under `Pagar com`. Error `Valor maior que a
  renda extra do mês.` (and an invalid amount) as `<p aria-live="polite">`
  under the toolbar, like the list error in `Planejar`.
- Inline panel, so there is no `Cancelar` and nothing to close: after
  `Lançar compra` succeeds, clear `Valor da compra` and reset `Parcelas` to 1.

### Cadastros - category rows

- Add a `Cartão de crédito` column to `cols-categories` (header span and a
  `--cols` track of about 110px) after `Fim do parcelamento`, holding a native
  `input type="checkbox"` with `aria-label="Cartão de crédito <nome>"`. The app
  has no checkbox yet: add one small rule so the global `input` and
  `.registration-list input { width: 100% }` styles do not stretch it
  (`width: auto`, `accent-color: var(--accent)`).
- The propagation warning is a `p.summary-note` as the last child of the same
  `li`, spanning the row (`grid-column: 1 / -1`), shown only while the checkbox
  is on and propagation is not `zero`; it follows the propagation select live
  because the row renders from state.
- On tablets the rows already reflow to two columns; the checkbox and warning
  need no extra breakpoint.
