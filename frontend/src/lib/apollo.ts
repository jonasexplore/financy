import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client'
import { setContext } from '@apollo/client/link/context'
import { onError } from '@apollo/client/link/error'
import { authStorage } from './auth-storage'

export const AUTH_EXPIRED_EVENT = 'financy:auth-expired'

const httpLink = new HttpLink({
  uri: import.meta.env.VITE_BACKEND_URL ?? 'http://localhost:4000/graphql',
})

const authLink = setContext((_, { headers }) => {
  const token = authStorage.getToken()
  return {
    headers: { ...headers, ...(token ? { authorization: `Bearer ${token}` } : {}) },
  }
})

const errorLink = onError(({ graphQLErrors, operation }) => {
  const isAuthOperation = ['Login', 'Register'].includes(operation.operationName)
  const unauthenticated = graphQLErrors?.some((error) => error.extensions?.code === 'UNAUTHENTICATED')
  if (unauthenticated && !isAuthOperation && authStorage.getToken()) {
    window.dispatchEvent(new Event(AUTH_EXPIRED_EVENT))
  }
})

export const apolloClient = new ApolloClient({
  link: ApolloLink.from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache({
    typePolicies: {
      Query: { fields: { transactions: { keyArgs: ['filter', 'page', 'perPage'] } } },
    },
  }),
  defaultOptions: {
    watchQuery: { fetchPolicy: 'cache-and-network' },
  },
})

export function getErrorMessage(error: unknown, fallback = 'Algo deu errado. Tente novamente.') {
  if (error && typeof error === 'object') {
    const apolloError = error as { graphQLErrors?: { message: string }[]; networkError?: unknown; message?: string }
    if (apolloError.graphQLErrors?.length) return apolloError.graphQLErrors[0].message
    if (apolloError.networkError) return 'Não foi possível conectar ao servidor'
  }
  return fallback
}
