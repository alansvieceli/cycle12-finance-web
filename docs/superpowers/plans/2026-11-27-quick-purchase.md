# Quick Purchase (Web) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Port the mobile quick purchase (spec 052) to the web: mark
categories as credit card in `Cadastros` and register a purchase from a
`Nova compra` panel in `Resumo`.

**Architecture:** `Category.isCreditCard` kept by `validateCategories`. A pure
domain module `src/domain/purchase.ts` mirrors the mobile helper (split,
invoice months, preview, state application). A new
`src/components/app/quick-purchase-panel.tsx` renders the panel next to
`Renda extra do mês`; `workspace-shell.tsx` only wires it.

**Tech Stack:** Next.js, TypeScript, Vitest + Testing Library, Playwright,
Biome, Knip, jscpd.

**Spec:** `docs/superpowers/specs/2026-11-27-quick-purchase-design.md` (its
Layout section is binding) and, for behavior, the mobile spec
`../cycle12-finance-app/docs/specs/052-quick-purchase.md`.

## Global Constraints

- Prerequisite: the sibling `../cycle12-finance-app` checkout contains mobile
  052 (its `validateCategories` keeps `isCreditCard`). Do not change the
  mobile project.
- Only `isCreditCard: true` is ever stored; unmarking sets `undefined`.
- Copy (exact, same as mobile except the propagation label):
  `Cartão de crédito`, `Parcelas de compras podem ser copiadas para meses
  futuros. Use propagação Zerar para cartões.`, `Nova compra`, `Valor da
  compra`, `Pagar com`, `Renda extra`, `Cartão`, `Fatura`, `Atual · <mês>`,
  `Próxima · <mês>` (month via `formatMonthLabel`), `Parcelas`,
  `Lançar compra`, `Marque uma categoria como cartão de crédito para lançar
  compras no cartão.`, `Valor maior que a renda extra do mês.`
- Money math in integer cents; remainder cents on the first installment.
- Installments 1..12 for `Atual`, 1..11 for `Próxima`.
- No new dependencies; no payment status changes; no new 12+ line clones.
- Semantic commits; each task fills its `docs/tasks/007-0N-*.md` Result.

## Review Focus

1. Float totals (`2340.45`, `0.29`) convert with `Math.round(total * 100)`;
   installments sum exactly to the total. → Task 3 test.
2. Switching to `Próxima` or to a card whose current invoice is paid clamps
   `Parcelas` to 11 and selects `Próxima`. → Task 4 test.
3. Renda extra purchase equal to the balance is allowed (balance → 0); the
   `Renda extra do mês` input shows the new balance right away. → Tasks 3, 4.
4. Hidden values mask the preview (`3x de R$ ••••`). → Task 4 test.
5. Amount typed with thousands separator (`2.340,45`) parses like
   `saveExtraIncome`. → Task 4 test.

---

### Task 1: Credit card field in types and backup (007-01)

**Files:**
- Modify: `src/domain/types.ts` (`Category`), `src/domain/backup.ts`
  (`validateCategories`, ~line 200)
- Test: `src/domain/backup.test.ts`, `src/domain/mobile-compatibility.test.ts`

**Interfaces:**
- Produces: `Category.isCreditCard?: boolean`.

- [ ] **Step 1: Write failing tests:** in `backup.test.ts`,
  `preserves the credit card mark across a backup round trip`,
  `restores a backup without the credit card mark as not a card`,
  `drops a non-true credit card mark` (raw payload `'yes'` → `undefined`);
  in `mobile-compatibility.test.ts` add `isCreditCard: true` to the fixture
  category (the existing `toMatchObject` on `categories` then asserts it).
- [ ] **Step 2: Run** `npx vitest run src/domain/backup.test.ts src/domain/mobile-compatibility.test.ts` → round-trip tests FAIL.
- [ ] **Step 3: Implement** the field and
  `isCreditCard: category.isCreditCard === true ? true : undefined`.
- [ ] **Step 4: Run** the same command → PASS.
- [ ] **Step 5: Commit** `feat: keep credit card mark on categories`.

### Task 2: Credit card checkbox and warning in Cadastros (007-02)

**Files:**
- Modify: `src/domain/registrations.ts` (`updateCategory` accepts
  `isCreditCard`), `src/components/app/registrations-screen.tsx`,
  `src/app/globals.css`
- Test: `src/domain/registrations.test.ts`, `src/app/page.test.tsx` (or a
  new `src/components/app/registrations-screen.test.tsx` rendering the screen)

**Interfaces:**
- Consumes: Task 1 field.
- Produces: `updateCategory(state, id, updates: Pick<Category, 'color' | 'installmentEndDate' | 'isCreditCard' | 'name' | 'propagation'>)`.

- [ ] **Step 1: Write failing tests:**
  - `updateCategory stores only a true credit card mark`: `isCreditCard: false`
    → stored `undefined`; `true` → `true`.
  - `shows the propagation warning for a non-zero credit card category`,
    `hides the warning when propagation is Zerar`,
    `checking Cartão de crédito marks the category` (checkbox
    `aria-label="Cartão de crédito <nome>"`).
- [ ] **Step 2: Run** the focused vitest files → FAIL.
- [ ] **Step 3: Implement** per the design's "Cadastros - category rows":
  new `cols-categories` column (~110px) after `Fim do parcelamento`, native
  checkbox, warning `p.summary-note` spanning the row
  (`grid-column: 1 / -1`), and the small checkbox CSS rule
  (`width: auto; accent-color: var(--accent)`). `updateCategory` normalizes
  `isCreditCard` to `true | undefined`.
- [ ] **Step 4: Run** focused tests and `npm run typecheck` → PASS.
- [ ] **Step 5: Commit** `feat: mark categories as credit card`.

### Task 3: Purchase domain module (007-03)

**Files:**
- Create: `src/domain/purchase.ts`, `src/domain/purchase.test.ts`

**Interfaces:**
- Consumes: `isAccountItemPaid` (`src/domain/calculations.ts`),
  `setMonthlyValueAmount`/`getMonthlyValueAmount`, `maskCurrency`.
- Produces (same names as mobile `src/lib/purchase.ts`):
  - `type PurchaseInvoice = 'current' | 'next'`
  - `type PurchaseEntry = { month: MonthNumber; year: number; amount: number }`
  - `splitPurchaseAmount(total: number, installments: number): number[]`
  - `getInvoiceMonth(settings: FinanceSettings, invoice: PurchaseInvoice): { month: MonthNumber; year: number }`
  - `isCurrentInvoiceAvailable(state: FinanceState, accountItemId: string): boolean`
  - `getMaxPurchaseInstallments(invoice: PurchaseInvoice): number`
  - `buildCardPurchaseEntries(settings: FinanceSettings, invoice: PurchaseInvoice, total: number, installments: number): PurchaseEntry[]`
  - `formatInstallmentPreview(amounts: number[], hidden: boolean): string`
  - `applyCardPurchase(state: FinanceState, accountItemId: string, entries: PurchaseEntry[]): FinanceState`
  - `applyExtraIncomePurchase(state: FinanceState, amount: number): FinanceState`
    (unchanged when `amount <= 0` or `> currentMonthExtraBalance`)
  - Mirror the mobile cents helper added in its final review (check
    `../cycle12-finance-app/src/lib/purchase.ts` for its exact name): compare
    and subtract the extra balance in cents
    (`Math.round(amount*100) > Math.round(balance*100)`), used by both
    `applyExtraIncomePurchase` and the panel. Test: balance `100.1 + 200.2`,
    amount `300.3` → allowed, balance exactly 0.

- [ ] **Step 1: Write failing tests** — the same cases as mobile plan Task 3:
  `splitPurchaseAmount(2340.45, 3)` → `[780.15, 780.15, 780.15]`;
  `(100, 3)` → `[33.34, 33.33, 33.33]`; `(0.01, 3)` → `[0.01, 0, 0]`;
  `split always sums to the total` for `[0.29, 19.99, 2340.45, 1000.01]` ×
  n 1..12; `getInvoiceMonth` Dec/2026 → current 12/2026, next 1/2027;
  `isCurrentInvoiceAvailable` false when paid; max 12/11;
  `buildCardPurchaseEntries(Nov/2026, 'next', 100, 3)` →
  `[{12/2026, 33.34}, {1/2027, 33.33}, {2/2027, 33.33}]`; preview strings
  `3x de R$ 780,15`, `1x de R$ 33,34 + 2x de R$ 33,33`, hidden `3x de R$ ••••`
  (compare with the formatter's output so non-breaking spaces match);
  `applyCardPurchase` adds to existing and creates missing values, statuses
  identical; `applyExtraIncomePurchase` 500−200 → 300, 500−500 → 0,
  500.01 → unchanged.
- [ ] **Step 2: Run** `npx vitest run src/domain/purchase.test.ts` → FAIL.
- [ ] **Step 3: Implement** (split: `cents = Math.round(total * 100)`,
  `base = Math.floor(cents / n)`, first gets `cents % n` extra).
- [ ] **Step 4: Run** → PASS; `npm run test:coverage` keeps domain ≥ 80%.
- [ ] **Step 5: Commit** `feat: add quick purchase calculations`.

### Task 4: `Nova compra` panel, E2E and docs (007-04)

**Files:**
- Create: `src/components/app/quick-purchase-panel.tsx`,
  `src/components/app/quick-purchase-panel.test.tsx`
- Modify: `src/components/app/workspace-shell.tsx` (wrap `Renda extra do mês`
  and the panel in one `summary-charts` row; wiring),
  `e2e/backup-import.spec.ts`, `docs/app-context.md`, task Result files

**Interfaces:**
- Consumes: Task 3 exports.
- Produces:

  ```ts
  type QuickPurchasePanelProps = {
    onAddCardPurchase: (accountItemId: string, entries: PurchaseEntry[]) => void;
    onAddExtraIncomePurchase: (amount: number) => void;
    state: FinanceState;
    valuesHidden: boolean;
  };
  ```

  The shell implements both with `onStateChange` + Task 3 functions and, for
  renda extra, also `setExtraIncome(String(newBalance))`.

- [ ] **Step 1: Write failing tests** in `quick-purchase-panel.test.tsx`
  (state: window Nov/2026, extra 500, card category `isCreditCard: true` with
  account `Nubank`, plus a non-card category):
  `lists only accounts from credit card categories`;
  `confirms a card purchase split across installments` (`2.340,45` parsed,
  `Próxima`, 3 → entries from Task 3; preview visible);
  `hides Atual when the current invoice is paid`;
  `clamps installments when the invoice changes to next` (12 → 11);
  `blocks a renda extra purchase above the balance` (600 → error, button
  disabled; 500 → callback 500);
  `disables the card option without card categories` (hint, `Renda extra`
  pressed); `masks the preview when values are hidden`;
  `clears the amount after a purchase`.
- [ ] **Step 2: Run** `npx vitest run src/components/app/quick-purchase-panel.test.tsx` → FAIL.
- [ ] **Step 3: Implement** the panel per the design's Layout
  (`summary-panel`, `label.field`, `fieldset.segmented` with `aria-pressed`,
  `select`, `toolbar` with number input + `span.summary-note` preview +
  `button.primary`, hint `p.summary-note`, error `<p aria-live="polite">`;
  no `Cancelar`; reset amount and `Parcelas` to 1 after success) and wire the
  shell.
- [ ] **Step 4: Add E2E** `registers card and renda extra purchases`:
  import a backup with a card category + account, buy `100` in 3x on
  `Próxima`, check the three months in `Planejar`, buy `200` on renda extra
  with extra 500, check `Renda extra do mês` shows 300, reload, values kept.
- [ ] **Step 5: Update** `docs/app-context.md` (Resumo `Nova compra`,
  Cadastros credit card mark) and the task Results.
- [ ] **Step 6: Verify** `npm run check`, `npm run dup` and `npm run build`
  → all pass.
- [ ] **Step 7: Commit** `feat: add quick purchase to summary`.
