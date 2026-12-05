import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { requireUser, type Context } from '../../context.js'
import { signToken } from '../../lib/auth.js'
import { badRequest, unauthenticated } from '../../lib/errors.js'
import { validate } from '../../lib/validate.js'

export const userTypeDefs = /* GraphQL */ `
  type User {
    id: ID!
    name: String!
    email: String!
    createdAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input RegisterInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input UpdateProfileInput {
    name: String!
  }

  type Query {
    me: User!
  }

  type Mutation {
    register(data: RegisterInput!): AuthPayload!
    login(data: LoginInput!): AuthPayload!
    updateProfile(data: UpdateProfileInput!): User!
  }
`

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Informe seu nome'),
  email: z.email('E-mail inválido').trim().toLowerCase(),
  password: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres'),
})

const loginSchema = z.object({
  email: z.email('E-mail inválido').trim().toLowerCase(),
  password: z.string().min(1, 'Informe sua senha'),
})

const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Informe seu nome'),
})

export const userResolvers = {
  User: {
    createdAt: (user: { createdAt: Date }) => user.createdAt.toISOString(),
  },
  Query: {
    me: async (_: unknown, __: unknown, ctx: Context) => {
      const userId = requireUser(ctx)
      const user = await ctx.prisma.user.findUnique({ where: { id: userId } })
      if (!user) throw unauthenticated('Usuário não encontrado')
      return user
    },
  },
  Mutation: {
    register: async (_: unknown, args: { data: unknown }, ctx: Context) => {
      const data = validate(registerSchema, args.data)

      const exists = await ctx.prisma.user.findUnique({ where: { email: data.email } })
      if (exists) throw badRequest('Já existe uma conta com este e-mail')

      const user = await ctx.prisma.user.create({
        data: { ...data, password: await bcrypt.hash(data.password, 10) },
      })

      return { token: signToken(user.id), user }
    },
    login: async (_: unknown, args: { data: unknown }, ctx: Context) => {
      const data = validate(loginSchema, args.data)

      const user = await ctx.prisma.user.findUnique({ where: { email: data.email } })
      const valid = user && (await bcrypt.compare(data.password, user.password))
      if (!user || !valid) throw unauthenticated('E-mail ou senha inválidos')

      return { token: signToken(user.id), user }
    },
    updateProfile: async (_: unknown, args: { data: unknown }, ctx: Context) => {
      const userId = requireUser(ctx)
      const data = validate(updateProfileSchema, args.data)
      return ctx.prisma.user.update({ where: { id: userId }, data })
    },
  },
}
