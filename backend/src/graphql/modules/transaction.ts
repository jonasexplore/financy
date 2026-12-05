import type { Prisma, Transaction } from '@prisma/client'
import { z } from 'zod'
import { requireUser, type Context } from '../../context.js'
import { badRequest, notFound } from '../../lib/errors.js'
import { validate } from '../../lib/validate.js'

export const transactionTypeDefs = /* GraphQL */ `
  enum TransactionType {
    income
    expense
  }

  type Transaction {
    id: ID!
    description: String!
    amount: Float!
    type: TransactionType!
    date: String!
    categoryId: ID
    category: Category
    createdAt: String!
  }

  type TransactionPage {
    items: [Transaction!]!
    total: Int!
    page: Int!
    perPage: Int!
    totalPages: Int!
  }

  input TransactionInput {
    description: String!
    amount: Float!
    type: TransactionType!
    "Data no formato YYYY-MM-DD ou ISO 8601"
    date: String!
    categoryId: ID
  }

  input TransactionFilter {
    search: String
    type: TransactionType
    categoryId: ID
    "Mês de 1 a 12 (exige year)"
    month: Int
    year: Int
  }

  extend type Query {
    transactions(filter: TransactionFilter, page: Int = 1, perPage: Int = 10): TransactionPage!
    transaction(id: ID!): Transaction!
  }

  extend type Mutation {
    createTransaction(data: TransactionInput!): Transaction!
    updateTransaction(id: ID!, data: TransactionInput!): Transaction!
    deleteTransaction(id: ID!): Boolean!
  }
`

function parseDate(value: string) {
  // Datas sem horário são salvas ao meio-dia UTC para não "voltar um dia" em fusos negativos
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00.000Z`) : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

const transactionSchema = z.object({
  description: z.string().trim().min(1, 'Informe a descrição'),
  amount: z.number().positive('O valor deve ser maior que zero'),
  type: z.enum(['income', 'expense']),
  date: z
    .string()
    .transform((value, ctx) => {
      const date = parseDate(value)
      if (!date) {
        ctx.addIssue({ code: 'custom', message: 'Data inválida' })
        return z.NEVER
      }
      return date
    }),
  categoryId: z
    .string()
    .nullish()
    .transform((value) => value || null),
})

export function monthRange(month: number, year: number) {
  return {
    gte: new Date(Date.UTC(year, month - 1, 1)),
    lt: new Date(Date.UTC(year, month, 1)),
  }
}

async function ensureCategoryBelongsToUser(ctx: Context, userId: string, categoryId: string | null) {
  if (!categoryId) return
  const category = await ctx.prisma.category.findFirst({ where: { id: categoryId, userId } })
  if (!category) throw badRequest('Categoria inválida')
}

async function findOwnTransaction(ctx: Context, id: string) {
  const userId = requireUser(ctx)
  const transaction = await ctx.prisma.transaction.findFirst({ where: { id, userId } })
  if (!transaction) throw notFound('Transação não encontrada')
  return transaction
}

interface TransactionsArgs {
  filter?: {
    search?: string | null
    type?: 'income' | 'expense' | null
    categoryId?: string | null
    month?: number | null
    year?: number | null
  } | null
  page: number
  perPage: number
}

export const transactionResolvers = {
  Transaction: {
    date: (transaction: Transaction) => transaction.date.toISOString(),
    createdAt: (transaction: Transaction) => transaction.createdAt.toISOString(),
    category: (transaction: Transaction, _: unknown, ctx: Context) =>
      transaction.categoryId
        ? ctx.prisma.category.findUnique({ where: { id: transaction.categoryId } })
        : null,
  },
  Query: {
    transactions: async (_: unknown, args: TransactionsArgs, ctx: Context) => {
      const userId = requireUser(ctx)
      const page = Math.max(1, args.page)
      const perPage = Math.min(100, Math.max(1, args.perPage))
      const filter = args.filter ?? {}

      const where: Prisma.TransactionWhereInput = { userId }
      if (filter.search?.trim()) where.description = { contains: filter.search.trim() }
      if (filter.type) where.type = filter.type
      if (filter.categoryId) where.categoryId = filter.categoryId
      if (filter.year) {
        where.date = filter.month
          ? monthRange(filter.month, filter.year)
          : { gte: new Date(Date.UTC(filter.year, 0, 1)), lt: new Date(Date.UTC(filter.year + 1, 0, 1)) }
      }

      const [items, total] = await Promise.all([
        ctx.prisma.transaction.findMany({
          where,
          orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
          skip: (page - 1) * perPage,
          take: perPage,
        }),
        ctx.prisma.transaction.count({ where }),
      ])

      return { items, total, page, perPage, totalPages: Math.max(1, Math.ceil(total / perPage)) }
    },
    transaction: (_: unknown, args: { id: string }, ctx: Context) => findOwnTransaction(ctx, args.id),
  },
  Mutation: {
    createTransaction: async (_: unknown, args: { data: unknown }, ctx: Context) => {
      const userId = requireUser(ctx)
      const data = validate(transactionSchema, args.data)
      await ensureCategoryBelongsToUser(ctx, userId, data.categoryId)
      return ctx.prisma.transaction.create({ data: { ...data, userId } })
    },
    updateTransaction: async (_: unknown, args: { id: string; data: unknown }, ctx: Context) => {
      const transaction = await findOwnTransaction(ctx, args.id)
      const data = validate(transactionSchema, args.data)
      await ensureCategoryBelongsToUser(ctx, transaction.userId, data.categoryId)
      return ctx.prisma.transaction.update({ where: { id: transaction.id }, data })
    },
    deleteTransaction: async (_: unknown, args: { id: string }, ctx: Context) => {
      const transaction = await findOwnTransaction(ctx, args.id)
      await ctx.prisma.transaction.delete({ where: { id: transaction.id } })
      return true
    },
  },
}
