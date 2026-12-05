# Financy — Backend

API GraphQL do Financy, feita com TypeScript, GraphQL Yoga, Prisma e SQLite.

## Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | Inicia a API em modo de desenvolvimento |
| `npm run build` | Compila o projeto para `dist` |
| `npm start` | Executa a versão compilada |
| `npm run db:migrate` | Cria/aplica migrations em desenvolvimento |
| `npm run db:deploy` | Aplica as migrations existentes |
| `npm run db:seed` | Popula o banco com um usuário de exemplo |
| `npm run db:studio` | Abre o Prisma Studio |

## Estrutura

```
src/
├── context.ts          # contexto do GraphQL (prisma + usuário autenticado)
├── env.ts              # validação das variáveis de ambiente
├── server.ts           # servidor HTTP com CORS
├── lib/                # auth (JWT), erros, validação e prisma
└── graphql/
    ├── schema.ts
    └── modules/        # user, category, transaction e summary
```

Veja o [README principal](../README.md) para instruções de execução.
