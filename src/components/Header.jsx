import { Link, useLocation } from 'react-router-dom'
import { AlertTriangle, BellRing, Menu, ShieldCheck } from 'lucide-react'
import { getBackupStatus } from '@/lib/backup'
import { APP_NAME } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useData } from '@/hooks/useData'
import { NAV_ITEMS } from '@/lib/navigation'

function todayLabel() {
  return new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function Header({ onMenuClick }) {
  const location = useLocation()
  const { meta } = useData()
  const backup = getBackupStatus(meta.lastBackupAt)

  const current =
    NAV_ITEMS.find((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
    ) ?? NAV_ITEMS[0]

  return (
    <header className="glass sticky top-0 z-20 border-b border-line">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Ouvrir le menu"
            className="rounded-xl border border-line bg-white p-2 text-navy-600 shadow-card transition hover:bg-navy-50 active:scale-95 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <p className="hidden text-[11px] font-semibold tracking-[0.14em] text-navy-300 uppercase sm:block">
              {APP_NAME}
            </p>
            <h1 className="truncate text-base font-semibold tracking-tight text-navy-800 sm:text-lg">
              {current.label}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <p className="hidden text-xs text-navy-400 capitalize xl:block">{todayLabel()}</p>
          <Link
            to="/donnees"
            className={cn(
              'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition active:scale-95',
              backup.needed
                ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                : 'border-line bg-white text-navy-600 hover:bg-navy-50',
            )}
            title="Gérer les sauvegardes"
          >
            {backup.needed ? (
              <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{backup.message}</span>
            <span className="sm:hidden">Sauvegarde</span>
          </Link>
          <span
            className="brand-gradient flex h-9 w-9 items-center justify-center rounded-full text-xs font-semibold text-white ring-2 ring-white shadow-glow"
            aria-hidden="true"
          >
            DC
          </span>
        </div>
      </div>

      {!backup.needed ? null : (
        <div className="flex items-center gap-2 border-t border-amber-100 bg-amber-50/70 px-4 py-1.5 text-[11px] text-amber-700 sm:px-6 lg:hidden">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Pensez à exporter une sauvegarde de vos données.</span>
        </div>
      )}
    </header>
  )
}
