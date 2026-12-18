import { Inbox } from 'lucide-react'

export default function EmptyState({ icon: Icon = Inbox, title, description, action }) {
  return (
    <div className="animate-fade-in flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-navy-200 bg-white/60 px-6 py-14 text-center backdrop-blur-sm">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-50 to-navy-100 text-accent-600 ring-1 ring-accent-100">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <div className="space-y-1.5">
        <p className="text-base font-semibold tracking-tight text-navy-800">{title}</p>
        {description ? (
          <p className="mx-auto max-w-md text-sm text-navy-400">{description}</p>
        ) : null}
      </div>
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  )
}
