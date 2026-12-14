import { cn } from '@/lib/utils'

export function Card({ className, ...props }) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-line bg-white shadow-[0_1px_2px_rgba(23,54,93,0.04),0_18px_36px_-30px_rgba(23,54,93,0.5)]',
        className,
      )}
      {...props}
    />
  )
}

export function CardHeader({ title, description, actions, className }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between',
        className,
      )}
    >
      <div>
        <h2 className="text-sm font-semibold text-navy-800">{title}</h2>
        {description ? <p className="mt-0.5 text-xs text-navy-400">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function CardBody({ className, ...props }) {
  return <div className={cn('p-5', className)} {...props} />
}
