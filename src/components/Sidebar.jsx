import { NavLink } from 'react-router-dom'
import { GraduationCap, Sparkles, X } from 'lucide-react'
import { APP_NAME, APP_SUBTITLE } from '@/lib/constants'
import { NAV_ITEMS } from '@/lib/navigation'
import { cn } from '@/lib/utils'

export default function Sidebar({ open, onClose }) {
  return (
    <>
      <div
        role="presentation"
        onClick={onClose}
        className={cn(
          'fixed inset-0 z-30 bg-navy-950/50 backdrop-blur-sm transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <aside
        className={cn(
          'brand-gradient fixed inset-y-0 left-0 z-40 flex w-72 flex-col text-navy-100 shadow-float transition-transform duration-300 ease-out lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between gap-3 px-5 pt-6 pb-5">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/12 text-white ring-1 ring-white/20 backdrop-blur">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-tight text-white">
                {APP_NAME}
              </p>
              <p className="truncate text-xs text-navy-200">{APP_SUBTITLE}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer le menu"
            className="rounded-lg p-1.5 text-navy-200 transition hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-[0.14em] text-navy-300 uppercase">
            Espace de travail
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-white text-navy-800 shadow-glow'
                      : 'text-navy-100/90 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'absolute top-1/2 left-0 h-6 w-1 -translate-y-1/2 rounded-r-full bg-accent-500 transition-opacity',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                      aria-hidden="true"
                    />
                    <Icon
                      className={cn(
                        'h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110',
                        isActive ? 'text-accent-600' : '',
                      )}
                      aria-hidden="true"
                    />
                    {item.label}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>

        <div className="px-3 pb-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
            <p className="flex items-center gap-2 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5 text-accent-300" aria-hidden="true" />
              Données locales
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-navy-200">
              Enregistrées dans ce navigateur uniquement. Pensez à exporter une sauvegarde
              régulièrement.
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
