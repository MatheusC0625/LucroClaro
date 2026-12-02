import { useContext } from 'react'
import { ViewContext } from '../app/viewContext'

export function useView() {
  const value = useContext(ViewContext)
  if (!value) {
    throw new Error('useView precisa estar dentro do ViewProvider')
  }
  return value
}
