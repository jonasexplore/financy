import { createSchema } from 'graphql-yoga'
import type { Context } from '../context.js'
import { categoryResolvers, categoryTypeDefs } from './modules/category.js'
import { userResolvers, userTypeDefs } from './modules/user.js'

export const schema = createSchema<Context>({
  typeDefs: [userTypeDefs, categoryTypeDefs],
  resolvers: [userResolvers, categoryResolvers],
})
