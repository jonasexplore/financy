import { requireUser, type Context } from '../../context.js'
import { monthRange } from './transaction.js'

export const summaryTypeDefs = /* GraphQL */ `
  type Summary {
    "Saldo total: soma de todas as entradas menos todas as saídas"
    balance: Float!
    monthIncome: Float!
    monthExpense: Float!
  }

  extend type Query {
    "Resumo financeiro. Sem mês/ano informados, usa o mês atual."
    summary(month: Int, year: Int): Summary!
  }
`

async function sumBy(ctx: Context, where: Parameters<Context['prisma']['transaction']['aggregate']>[0]['where']) {
  const result = await ctx.prisma.transaction.aggregate({ where, _sum: { amount: true } })
  return result._sum.amount ?? 0
}

export const summaryResolvers = {
  Query: {
    summary: async (_: unknown, args: { month?: number | null; year?: number | null }, ctx: Context) => {
      const userId = requireUser(ctx)
      const now = new Date()
      const month = args.month ?? now.getMonth() + 1
      const year = args.year ?? now.getFullYear()
      const date = monthRange(month, year)

      const [totalIncome, totalExpense, monthIncome, monthExpense] = await Promise.all([
        sumBy(ctx, { userId, type: 'income' }),
        sumBy(ctx, { userId, type: 'expense' }),
        sumBy(ctx, { userId, type: 'income', date }),
        sumBy(ctx, { userId, type: 'expense', date }),
      ])

      return { balance: totalIncome - totalExpense, monthIncome, monthExpense }
    },
  },
}
