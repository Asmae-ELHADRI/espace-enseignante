import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { useData } from '@/hooks/useData'
import { NAV_ITEMS } from '@/lib/navigation'
import { cn } from '@/lib/utils'
import Header from './Header'
import Sidebar from './Sidebar'

function MobileNav() {
  return (
    <nav className="glass fixed inset-x-0 bottom-0 z-20 border-t border-line pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex items-stretch justify-around px-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] font-medium transition',
                  isActive ? 'text-accent-700' : 'text-navy-400 hover:text-navy-700',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-xl transition',
                      isActive ? 'bg-accent-50 text-accent-700' : 'text-navy-400',
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </span>
                  <span className="max-w-full truncate">{item.label.split(' ')[0]}</span>
                </>
              )}
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { storageAvailable } = useData()
  const location = useLocation()

  return (
    <div className="min-h-screen">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="lg:pl-72">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        {!storageAvailable ? (
          <div className="border-b border-amber-200 bg-amber-50 px-4 py-3 sm:px-6 lg:px-8">
            <p className="flex items-start gap-2 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Le stockage local du navigateur est indisponible. Les modifications ne pourront pas
              être conservées après la fermeture de l’application.
            </p>
          </div>
        ) : null}

        <main className="mx-auto w-full max-w-7xl px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8 lg:pb-10">
          <div key={location.pathname} className="animate-fade-up">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileNav />
    </div>
  )
}
