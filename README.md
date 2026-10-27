# Cycle12 Finance Web

Companheiro local-first do Cycle12 Finance para trabalhar com backups `.c12f`
em um computador. O projeto está em construção.

Ele não envia dados a um servidor, não possui conta, sincronização automática,
lembretes, bloqueio de acesso ou IA nesta versão. Os dados de trabalho ficam no
navegador; exporte um backup ao terminar, pois limpar os dados do site pode
removê-los.

No estágio atual, a tela inicial lê e valida um arquivo `.c12f` escolhido
contra o formato e a assinatura de integridade do app mobile. Ela mostra um
resumo e abre a área `Resumo` na sessão atual, ou explica por que o arquivo
foi rejeitado. A persistência da cópia de trabalho e a exportação ainda serão
entregues nas próximas tarefas.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Validação

```bash
npm run check
npm run dup
npm run build
npm run test:e2e
```

Na primeira execução E2E, instale o Chromium de teste com
`npx playwright install chromium`.
