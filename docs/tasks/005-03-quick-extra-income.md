# 005-03 — Renda extra no resumo

## Objetivo

Permitir lançar a renda extra do mês atual diretamente pelo `Resumo`, como no
fluxo financeiro principal, e refletir o novo saldo imediatamente.

## Escopo

- Campo de valor e confirmação explícita no Resumo.
- Atualização apenas de `settings.currentMonthExtraBalance` via workspace.
- E2E: inserir renda extra, validar saldo e recarregar o navegador.
