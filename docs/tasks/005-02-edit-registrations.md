# 005-02 — Edição de cadastros

## Objetivo

Permitir corrigir categorias, contas e assinaturas existentes sem recriá-las,
mantendo seus identificadores e referências de valores, pagamentos e histórico.

## Escopo

- Editar categoria (nome e propagação), conta (nome, categoria e vencimento) e
  assinatura (nome, valor e grupo).
- Salvar por uma ação explícita e manter as edições no IndexedDB.
- Cobrir a mutação pura por teste unitário e o fluxo visível por Playwright.

## Segurança

Editar nunca remove valores mensais ou status. Exclusões existentes permanecem
deliberadas e serão cobertas por confirmação em uma tarefa própria.
