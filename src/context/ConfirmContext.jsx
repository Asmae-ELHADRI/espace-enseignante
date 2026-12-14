import { useCallback, useMemo, useRef, useState } from 'react'
import ConfirmDialog from '@/components/ConfirmDialog'
import { ConfirmContext } from './confirm-context'

export function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null)
  const resolveRef = useRef(null)

  const confirm = useCallback((options = {}) => {
    resolveRef.current?.(false)
    return new Promise((resolve) => {
      resolveRef.current = resolve
      setRequest({
        title: options.title ?? 'Confirmer l’action',
        message: options.message ?? 'Cette action est irréversible.',
        confirmLabel: options.confirmLabel ?? 'Confirmer',
        cancelLabel: options.cancelLabel ?? 'Annuler',
        tone: options.tone ?? 'danger',
      })
    })
  }, [])

  const settle = useCallback((result) => {
    const resolve = resolveRef.current
    resolveRef.current = null
    setRequest(null)
    if (resolve) resolve(result)
  }, [])

  const value = useMemo(() => ({ confirm }), [confirm])

  return (
    <ConfirmContext.Provider value={value}>
      {children}
      <ConfirmDialog
        open={Boolean(request)}
        title={request?.title}
        message={request?.message}
        confirmLabel={request?.confirmLabel}
        cancelLabel={request?.cancelLabel}
        tone={request?.tone}
        onConfirm={() => settle(true)}
        onCancel={() => settle(false)}
      />
    </ConfirmContext.Provider>
  )
}
