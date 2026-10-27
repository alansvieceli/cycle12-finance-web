# Evidência de compatibilidade do backup

Data da validação: 27 de outubro de 2026.

## Contrato verificado

- Envelope `cycle12-finance-backup`, versão 1.
- Payload JSON canônico ordenado recursivamente e hash SHA-256.
- Referências entre categorias, contas, valores mensais e pagamentos.
- Campos de histórico, assinaturas, propagação, parcelamento, cor e revisão.

## Provas automatizadas

`src/domain/mobile-compatibility.test.ts` cria um estado financeiro sintético na
web, exporta o `.c12f` e o entrega diretamente para
`../cycle12-finance-app/src/lib/financeBackup.ts` — o validador utilizado pelo
mobile `4.0.42`. O teste confirma também a preservação da cor de categoria.

`e2e/release-acceptance.spec.ts` valida a jornada de navegador completa:

1. importar um backup sintético;
2. alterar a cor de categoria e criar uma conta com valor no mês atual;
3. exportar o backup;
4. importar o arquivo baixado sobre a cópia local;
5. confirmar que os dois ajustes permanecem disponíveis.

## Gates executados

Todos passaram nesta validação:

- `npm run check`: Biome, TypeScript, 54 testes unitários, Knip, Knip de
  produção e 30 testes Playwright.
- Cobertura global: 89,06% statements, 80,46% branches, 94,60% functions e
  92,02% lines. O domínio ficou acima de 80% em todas as métricas.
- `npm run dup`: 1,12% de tokens duplicados, abaixo do limite de 5%.
- `npm run build`: build estático de produção concluído.

Os avisos `NO_COLOR` emitidos pelo ambiente do Playwright não representam
falha de teste nem alteram a aplicação.
