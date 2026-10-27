# Cycle12 Finance Web

Companheiro local-first do Cycle12 Finance para trabalhar no computador com um
backup `.c12f` exportado pelo app mobile. Ele não tem conta, servidor, nuvem,
sincronização automática, lembretes, bloqueio de acesso ou IA.

## Como os dados funcionam

1. Exporte um backup no app mobile.
2. Importe o arquivo `.c12f` nesta aplicação.
3. Faça os ajustes no navegador e use **Fazer backup** ao terminar.
4. Restaure o arquivo exportado de volta no app mobile.

O backup é validado antes de substituir a cópia local. A cópia de trabalho
permanece apenas no IndexedDB do navegador, inclusive depois de recarregar a
página. Limpar os dados do site pode apagá-la: exporte um novo backup sempre
que houver alterações não exportadas.

## Recursos disponíveis

- Resumo mensal com saldo, comprometimento, pagamentos, distribuição da renda,
  meta, tendência, histórico e renda extra.
- Gráficos de comprometimento, saldo, categorias e assinaturas.
- Planejamento dos doze meses, ajustes parcelados e importação de lista de
  valores.
- Cadastros de categorias, contas e assinaturas, com cores, propagação,
  parcelamento e exclusões confirmadas.
- Pagamentos para marcar/revisar, ajustar valores e criar uma conta já com
  valor no mês atual.
- Ajustes financeiros, avanço da janela, substituição de backup, exportação e
  limpeza local confirmada.

## Compatibilidade de backup

O formato é `cycle12-finance-backup` versão 1, com o mesmo payload canônico e
hash SHA-256 usados pelo app mobile. A suíte inclui uma prova sintética que
passa um backup criado na web pelo validador real do mobile `4.0.42`, além de
uma jornada E2E de editar, exportar e reimportar. Nunca use backups pessoais
como fixture ou os adicione ao repositório.

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`. Para a primeira execução E2E, instale o Chromium
do Playwright:

```bash
npx playwright install chromium
```

## Validação

```bash
npm run check
npm run dup
npm run build
```

`npm run check` executa Biome, TypeScript, cobertura de testes unitários,
Knip e os fluxos Playwright. A verificação de compatibilidade precisa do
repositório móvel irmão em `../cycle12-finance-app`, como nesta área de
trabalho.
