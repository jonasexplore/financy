import { useApolloClient } from '@apollo/client'
import { useCallback } from 'react'

/** Atualiza todas as queries que estão na tela depois de uma mutation */
export function useRefetchActive() {
  const client = useApolloClient()
  return useCallback(() => client.refetchQueries({ include: 'active' }), [client])
}
