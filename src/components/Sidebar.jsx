import { NavLink } from 'react-router-dom'
import { GraduationCap, X } from 'lucide-react'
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
          'fixed inset-0 z-30 bg-navy-950/40 backdrop-blur-[1px] lg:hidden',
          open ? 'block' : 'hidden',
        )}
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-navy-700 text-navy-100 transition-transform duration-200 lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
              <GraduationCap className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{APP_NAME}</p>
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

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          <p className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-navy-300 uppercase">
            Navigation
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
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                    isActive
                      ? 'bg-white text-navy-800 shadow-sm'
                      : 'text-navy-100 hover:bg-white/10 hover:text-white',
                  )
                }
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-white/10 px-5 py-4">
          <p className="text-xs leading-relaxed text-navy-200">
            Données enregistrées localement dans ce navigateur. Pensez à exporter une sauvegarde
            régulièrement.
          </p>
        </div>
      </aside>
    </>
  )
}
