import { useContext } from 'react'
import { AccountContext } from '../app/accountContext'

export function useAccount() {
  const value = useContext(AccountContext)
  if (!value) {
    throw new Error('useAccount precisa estar dentro do AccountProvider')
  }
  return value
}
