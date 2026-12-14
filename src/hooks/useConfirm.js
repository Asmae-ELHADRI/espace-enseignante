import { useContext } from 'react'
import { ConfirmContext } from '@/context/confirm-context'

export function useConfirm() {
  const context = useContext(ConfirmContext)
  if (!context) {
    throw new Error('useConfirm doit être utilisé à l’intérieur d’un ConfirmProvider.')
  }
  return context.confirm
}
