# Financy

Aplicação para organização de finanças pessoais: cadastre suas receitas e despesas, organize-as em categorias e acompanhe o saldo pelo dashboard.

O repositório é dividido em duas pastas:

| Pasta | Descrição | Tecnologias |
| --- | --- | --- |
| [`backend`](./backend) | API GraphQL | TypeScript, GraphQL Yoga, Prisma, SQLite, JWT |
| [`frontend`](./frontend) | Aplicação web | TypeScript, React, Vite, Apollo Client, TailwindCSS, Radix UI, React Hook Form, Zod |

## Funcionalidades

- Criar conta e fazer login (autenticação com JWT)
- Cada usuário vê e gerencia apenas as próprias transações e categorias
- CRUD de transações (com busca, filtros por tipo, categoria e período e paginação)
- CRUD de categorias (com ícone e cor)
- Dashboard com saldo total, receitas e despesas do mês, transações recentes e resumo por categoria
- Página de perfil para editar o nome e sair da conta

## Como executar

Pré-requisitos: Node.js 20+ e npm.

### Backend

```bash
cd backend
cp .env.example .env      # preencha o JWT_SECRET
npm install
npx prisma migrate deploy # cria o banco SQLite
npm run db:seed           # opcional: cria um usuário com dados de exemplo
npm run dev
```

A API fica disponível em `http://localhost:4000/graphql` (o GraphiQL abre no navegador nesse endereço).

Usuário criado pelo seed: `teste@financy.com` / `12345678`.

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

A aplicação fica disponível em `http://localhost:5173`.

## Variáveis de ambiente

### `backend/.env`

| Variável | Descrição |
| --- | --- |
| `JWT_SECRET` | Chave usada para assinar os tokens JWT |
| `DATABASE_URL` | Caminho do banco SQLite (ex.: `file:./dev.db`) |
| `PORT` | Porta da API (padrão `4000`) |
| `CORS_ORIGIN` | Origens liberadas no CORS, separadas por vírgula (padrão `*`) |

### `frontend/.env`

| Variável | Descrição |
| --- | --- |
| `VITE_BACKEND_URL` | URL do endpoint GraphQL (ex.: `http://localhost:4000/graphql`) |

## API GraphQL

Rotas protegidas exigem o header `Authorization: Bearer <token>`.

```graphql
type Query {
  me: User!
  categories: [Category!]!
  category(id: ID!): Category!
  transactions(filter: TransactionFilter, page: Int = 1, perPage: Int = 10): TransactionPage!
  transaction(id: ID!): Transaction!
  summary(month: Int, year: Int): Summary!
}

type Mutation {
  register(data: RegisterInput!): AuthPayload!
  login(data: LoginInput!): AuthPayload!
  updateProfile(data: UpdateProfileInput!): User!

  createCategory(data: CategoryInput!): Category!
  updateCategory(id: ID!, data: CategoryInput!): Category!
  deleteCategory(id: ID!): Boolean!

  createTransaction(data: TransactionInput!): Transaction!
  updateTransaction(id: ID!, data: TransactionInput!): Transaction!
  deleteTransaction(id: ID!): Boolean!
}
```

Ao excluir uma categoria, as transações dela são mantidas e ficam sem categoria.
