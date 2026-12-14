import { Link, useLocation } from 'react-router-dom'
import { AlertTriangle, Menu, DatabaseBackup } from 'lucide-react'
import { getBackupStatus } from '@/lib/backup'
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
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Ouvrir le menu"
            className="rounded-lg border border-line p-2 text-navy-600 transition hover:bg-navy-50 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold text-navy-800">{current.label}</h1>
            <p className="hidden text-xs text-navy-400 capitalize sm:block">{todayLabel()}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/donnees"
            className={cn(
              'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition',
              backup.needed
                ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                : 'border-line bg-white text-navy-600 hover:bg-navy-50',
            )}
            title="Gérer les sauvegardes"
          >
            {backup.needed ? (
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            ) : (
              <DatabaseBackup className="h-4 w-4" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{backup.message}</span>
            <span className="sm:hidden">Sauvegarde</span>
          </Link>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-700 text-xs font-semibold text-white">
            DC
          </span>
        </div>
      </div>
    </header>
  )
}
