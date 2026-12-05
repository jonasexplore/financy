import type { YogaInitialContext } from 'graphql-yoga'
import { getUserIdFromAuthHeader } from './lib/auth.js'
import { unauthenticated } from './lib/errors.js'
import { prisma } from './lib/prisma.js'

export interface Context {
  prisma: typeof prisma
  userId: string | null
}

export async function createContext({ request }: YogaInitialContext): Promise<Context> {
  return {
    prisma,
    userId: getUserIdFromAuthHeader(request.headers.get('authorization')),
  }
}

export function requireUser(ctx: Context): string {
  if (!ctx.userId) throw unauthenticated()
  return ctx.userId
}
