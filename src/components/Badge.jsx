import { cn } from '@/lib/utils'

export default function Badge({ children, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-line bg-navy-50 px-2.5 py-0.5 text-xs font-medium text-navy-600',
        className,
      )}
    >
      {children}
    </span>
  )
}
