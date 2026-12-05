import { useApolloClient, useMutation } from '@apollo/client'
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
  updateUser: (user: User) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useApolloClient()
  const [user, setUser] = useState<User | null>(null)
  // Se já existe um token salvo, buscamos o usuário antes de liberar a aplicação
  const [isLoading, setIsLoading] = useState(() => !!authStorage.getToken())

  const [login] = useMutation<{ login: AuthPayload }>(LOGIN_MUTATION)
  const [register] = useMutation<{ register: AuthPayload }>(REGISTER_MUTATION)

  const signOut = useCallback(async () => {
    authStorage.clear()
    setUser(null)
    await client.clearStore()
  }, [client])

  const startSession = useCallback(
    async (payload: AuthPayload, remember: boolean) => {
      // Garante que nada em cache de uma sessão anterior apareça para o novo usuário
      await client.clearStore()
      authStorage.setToken(payload.token, remember)
      setUser(payload.user)
    },
    [client],
  )

  useEffect(() => {
    if (!authStorage.getToken()) return

    let active = true
    client
      .query<{ me: User }>({ query: ME_QUERY, fetchPolicy: 'network-only' })
      .then(({ data }) => {
        if (active) setUser(data.me)
      })
      .catch(() => {
        if (active) void signOut()
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [client, signOut])

  const signIn = useCallback<AuthContextValue['signIn']>(
    async ({ email, password, remember }) => {
      const result = await login({ variables: { data: { email, password } } })
      if (result.data) await startSession(result.data.login, remember)
    },
    [login, startSession],
  )

  const signUp = useCallback<AuthContextValue['signUp']>(
    async (input) => {
      const result = await register({ variables: { data: input } })
      if (result.data) await startSession(result.data.register, true)
    },
    [register, startSession],
  )

  useEffect(() => {
    const handleExpired = () => void signOut()
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired)
  }, [signOut])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isLoading,
      signIn,
      signUp,
      signOut,
      updateUser: setUser,
    }),
    [user, isLoading, signIn, signUp, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return context
}
