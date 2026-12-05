import { useApolloClient, useMutation, useQuery } from '@apollo/client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LOGIN_MUTATION, ME_QUERY, REGISTER_MUTATION } from '@/graphql/auth'
import { AUTH_EXPIRED_EVENT } from '@/lib/apollo'
import { authStorage } from '@/lib/auth-storage'
import type { User } from '@/types'

interface AuthPayload {
  token: string
  user: User
}

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  signIn: (data: { email: string; password: string; remember: boolean }) => Promise<void>
  signUp: (data: { name: string; email: string; password: string }) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useApolloClient()
  const [token, setToken] = useState(() => authStorage.getToken())

  const { data, loading } = useQuery<{ me: User }>(ME_QUERY, {
    skip: !token,
    fetchPolicy: 'cache-first',
  })

  const [login] = useMutation<{ login: AuthPayload }>(LOGIN_MUTATION)
  const [register] = useMutation<{ register: AuthPayload }>(REGISTER_MUTATION)

  const storeSession = useCallback(
    (payload: AuthPayload, remember: boolean) => {
      authStorage.setToken(payload.token, remember)
      client.writeQuery({ query: ME_QUERY, data: { me: payload.user } })
      setToken(payload.token)
    },
    [client],
  )

  const signIn = useCallback<AuthContextValue['signIn']>(
    async ({ email, password, remember }) => {
      const result = await login({ variables: { data: { email, password } } })
      if (result.data) storeSession(result.data.login, remember)
    },
    [login, storeSession],
  )

  const signUp = useCallback<AuthContextValue['signUp']>(
    async (input) => {
      const result = await register({ variables: { data: input } })
      if (result.data) storeSession(result.data.register, true)
    },
    [register, storeSession],
  )

  const signOut = useCallback(async () => {
    authStorage.clear()
    setToken(null)
    await client.clearStore()
  }, [client])

  useEffect(() => {
    const handleExpired = () => void signOut()
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired)
  }, [signOut])

  const user = token ? (data?.me ?? null) : null

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!token && !!user,
      isLoading: !!token && !user && loading,
      signIn,
      signUp,
      signOut,
    }),
    [user, token, loading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return context
}
