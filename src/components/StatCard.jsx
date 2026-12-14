import { cn } from '@/lib/utils'
import { Card } from './Card'

const TONES = {
  accent: 'bg-accent-50 text-accent-700',
  navy: 'bg-navy-50 text-navy-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
}

export default function StatCard({ icon: Icon, label, value, hint, tone = 'accent' }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-navy-400">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-navy-800">
            {value}
          </p>
          {hint ? <p className="mt-1 text-xs text-navy-400">{hint}</p> : null}
        </div>
        <span
          className={cn(
            'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl',
            TONES[tone] ?? TONES.accent,
          )}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
    </Card>
  )
}
