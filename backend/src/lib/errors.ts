import { GraphQLError } from 'graphql'

export function unauthenticated(message = 'Você precisa estar autenticado') {
  return new GraphQLError(message, { extensions: { code: 'UNAUTHENTICATED' } })
}

export function badRequest(message: string) {
  return new GraphQLError(message, { extensions: { code: 'BAD_USER_INPUT' } })
}

export function notFound(message: string) {
  return new GraphQLError(message, { extensions: { code: 'NOT_FOUND' } })
}
