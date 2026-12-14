import { useContext } from 'react'
import { DataContext } from '@/context/data-context'

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData doit être utilisé à l’intérieur d’un DataProvider.')
  }
  return context
}
