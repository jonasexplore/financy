import type { Category } from '@prisma/client'
import { z } from 'zod'
import { requireUser, type Context } from '../../context.js'
import { notFound } from '../../lib/errors.js'
import { validate } from '../../lib/validate.js'

export const categoryTypeDefs = /* GraphQL */ `
  type Category {
    id: ID!
    title: String!
    description: String
    icon: String!
    color: String!
    transactionsCount: Int!
    totalAmount: Float!
    createdAt: String!
  }

  input CategoryInput {
    title: String!
    description: String
    icon: String!
    color: String!
  }

  extend type Query {
    categories: [Category!]!
    category(id: ID!): Category!
  }

  extend type Mutation {
    createCategory(data: CategoryInput!): Category!
    updateCategory(id: ID!, data: CategoryInput!): Category!
    deleteCategory(id: ID!): Boolean!
  }
`

const categorySchema = z.object({
  title: z.string().trim().min(1, 'Informe o título da categoria'),
  description: z
    .string()
    .trim()
    .nullish()
    .transform((value) => value || null),
  icon: z.string().trim().min(1, 'Selecione um ícone'),
  color: z.string().trim().min(1, 'Selecione uma cor'),
})

async function findOwnCategory(ctx: Context, id: string) {
  const userId = requireUser(ctx)
  const category = await ctx.prisma.category.findFirst({ where: { id, userId } })
  if (!category) throw notFound('Categoria não encontrada')
  return category
}

export const categoryResolvers = {
  Category: {
    createdAt: (category: Category) => category.createdAt.toISOString(),
    transactionsCount: (category: Category, _: unknown, ctx: Context) =>
      ctx.prisma.transaction.count({ where: { categoryId: category.id } }),
    totalAmount: async (category: Category, _: unknown, ctx: Context) => {
      const result = await ctx.prisma.transaction.aggregate({
        where: { categoryId: category.id },
        _sum: { amount: true },
      })
      return result._sum.amount ?? 0
    },
  },
  Query: {
    categories: (_: unknown, __: unknown, ctx: Context) => {
      const userId = requireUser(ctx)
      return ctx.prisma.category.findMany({
        where: { userId },
        orderBy: { title: 'asc' },
      })
    },
    category: (_: unknown, args: { id: string }, ctx: Context) => findOwnCategory(ctx, args.id),
  },
  Mutation: {
    createCategory: (_: unknown, args: { data: unknown }, ctx: Context) => {
      const userId = requireUser(ctx)
      const data = validate(categorySchema, args.data)
      return ctx.prisma.category.create({ data: { ...data, userId } })
    },
    updateCategory: async (_: unknown, args: { id: string; data: unknown }, ctx: Context) => {
      const category = await findOwnCategory(ctx, args.id)
      const data = validate(categorySchema, args.data)
      return ctx.prisma.category.update({ where: { id: category.id }, data })
    },
    deleteCategory: async (_: unknown, args: { id: string }, ctx: Context) => {
      const category = await findOwnCategory(ctx, args.id)
      await ctx.prisma.category.delete({ where: { id: category.id } })
      return true
    },
  },
}
