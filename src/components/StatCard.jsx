import { cn } from '@/lib/utils'
import { Card } from './Card'

const TONES = {
  accent: 'from-accent-500 to-accent-700',
  navy: 'from-navy-600 to-navy-800',
  emerald: 'from-emerald-500 to-emerald-700',
  amber: 'from-amber-400 to-amber-600',
}

export default function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'accent',
  className,
}) {
  return (
    <Card
      className={cn(
        'group relative overflow-hidden p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-hover',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-navy-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-navy-800">{value}</p>
          {hint ? <p className="mt-1 text-xs text-navy-400">{hint}</p> : null}
        </div>
        <span
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white shadow-sm transition-transform duration-300 group-hover:scale-105',
            TONES[tone] ?? TONES.accent,
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </Card>
  )
}
