import { createSchema } from 'graphql-yoga'
import type { Context } from '../context.js'
import { categoryResolvers, categoryTypeDefs } from './modules/category.js'
import { summaryResolvers, summaryTypeDefs } from './modules/summary.js'
import { transactionResolvers, transactionTypeDefs } from './modules/transaction.js'
import { userResolvers, userTypeDefs } from './modules/user.js'

export const schema = createSchema<Context>({
  typeDefs: [userTypeDefs, categoryTypeDefs, transactionTypeDefs, summaryTypeDefs],
  resolvers: [userResolvers, categoryResolvers, transactionResolvers, summaryResolvers],
})
