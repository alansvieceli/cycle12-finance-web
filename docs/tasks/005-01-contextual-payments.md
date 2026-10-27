# 005-01 — Pagamentos contextual

## Objetivo

Entregar a área secundária de pagamentos do mês atual, acessível a partir de
`Resumo`, sem duplicar o estado financeiro nem mudar as regras do aplicativo
mobile.

## Escopo aprovado

- Abrir e fechar `Pagamentos` a partir de `Resumo`.
- Mostrar as contas do mês atual com valor, vencimento, pago e revisado.
- Alternar pago e revisão com os helpers de domínio existentes.
- Persistir cada alteração no workspace e cobrir o fluxo por Playwright.

## Fora do escopo desta tarefa

- Criar conta ou ajustar valor diretamente por `Pagamentos`; esses fluxos
  continuam em `Cadastros` e `Planejar`.

## Validação

- E2E vermelho antes da interface e verde depois, cobrindo abrir, pagar,
  revisar e voltar para `Resumo`.
- TypeScript e teste E2E focalizados.
