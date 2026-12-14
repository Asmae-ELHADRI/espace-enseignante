import { cn } from '@/lib/utils'

const CONTROL_BASE =
  'w-full rounded-lg border bg-white px-3 py-2 text-sm text-navy-800 transition placeholder:text-navy-300 focus:outline-none focus:ring-2 disabled:bg-navy-50 disabled:text-navy-400'

function controlClasses(invalid, className) {
  return cn(
    CONTROL_BASE,
    invalid
      ? 'border-red-300 focus:border-red-400 focus:ring-red-500/20'
      : 'border-line focus:border-accent-500 focus:ring-accent-500/20',
    className,
  )
}

export function Field({ label, htmlFor, required, error, hint, children, className }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label ? (
        <label htmlFor={htmlFor} className="block text-sm font-medium text-navy-700">
          {label}
          {required ? <span className="text-red-500"> *</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <p className="text-xs font-medium text-red-600">{error}</p>
      ) : hint ? (
        <p className="text-xs text-navy-400">{hint}</p>
      ) : null}
    </div>
  )
}

export function Input({ invalid, className, ...props }) {
  return <input className={controlClasses(invalid, className)} {...props} />
}

export function Select({ invalid, className, children, ...props }) {
  return (
    <select className={controlClasses(invalid, cn('appearance-none pr-9', className))} {...props}>
      {children}
    </select>
  )
}

export function Textarea({ invalid, className, rows = 3, ...props }) {
  return (
    <textarea
      rows={rows}
      className={controlClasses(invalid, cn('resize-y', className))}
      {...props}
    />
  )
}
