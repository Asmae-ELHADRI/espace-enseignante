import { useCallback, useMemo, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react'
import { cn, uid } from '@/lib/utils'
import { ToastContext } from './toast-context'

const ICONS = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
}

const TONES = {
  success: 'bg-emerald-50 text-emerald-600',
  error: 'bg-red-50 text-red-600',
  info: 'bg-accent-50 text-accent-700',
}

const ACCENTS = {
  success: 'bg-emerald-500',
  error: 'bg-red-500',
  info: 'bg-accent-500',
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const notify = useCallback(
    (message, options = {}) => {
      const type = options.type ?? 'success'
      const id = uid()
      const duration = options.duration ?? (type === 'error' ? 6000 : 4000)
      setToasts((prev) => [...prev, { id, message, type }])
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration)
      }
      return id
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({
      notify,
      success: (message, options) => notify(message, { ...options, type: 'success' }),
      error: (message, options) => notify(message, { ...options, type: 'error' }),
      info: (message, options) => notify(message, { ...options, type: 'info' }),
      dismiss,
    }),
    [notify, dismiss],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[100] flex flex-col items-center gap-2.5 px-4 pt-4 sm:items-end sm:px-6"
        role="status"
        aria-live="polite"
      >
        {toasts.map((toast) => {
          const Icon = ICONS[toast.type] ?? Info
          return (
            <div
              key={toast.id}
              className="animate-toast-in pointer-events-auto relative flex w-full max-w-sm items-start gap-3 overflow-hidden rounded-2xl border border-line bg-white/95 py-3 pr-3 pl-4 shadow-float backdrop-blur"
            >
              <span
                className={cn('absolute inset-y-0 left-0 w-1', ACCENTS[toast.type] ?? ACCENTS.info)}
                aria-hidden="true"
              />
              <span
                className={cn(
                  'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl',
                  TONES[toast.type] ?? TONES.info,
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="flex-1 pt-1 text-sm font-medium text-navy-700">{toast.message}</p>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                className="rounded-lg p-1 text-navy-400 transition hover:bg-navy-50 hover:text-navy-700"
                aria-label="Fermer la notification"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
