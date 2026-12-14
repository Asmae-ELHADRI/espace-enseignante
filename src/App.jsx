import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Layout from '@/components/Layout'
import { ConfirmProvider } from '@/context/ConfirmContext'
import { DataProvider } from '@/context/DataContext'
import { ToastProvider } from '@/context/ToastContext'

const Dashboard = lazy(() => import('@/pages/Dashboard'))
const Groups = lazy(() => import('@/pages/Groups'))
const Students = lazy(() => import('@/pages/Students'))
const Attendance = lazy(() => import('@/pages/Attendance'))
const Sessions = lazy(() => import('@/pages/Sessions'))
const PedagogicalTracking = lazy(() => import('@/pages/PedagogicalTracking'))
const DataManagement = lazy(() => import('@/pages/DataManagement'))

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-24 text-sm text-navy-400">
      Chargement…
    </div>
  )
}

export default function App() {
  return (
    <DataProvider>
      <ToastProvider>
        <ConfirmProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route
                  index
                  element={
                    <Suspense fallback={<PageLoader />}>
                      <Dashboard />
                    </Suspense>
                  }
                />
                <Route
                  path="groupes"
                  element={
                    <Suspense fallback={<PageLoader />}>
                      <Groups />
                    </Suspense>
                  }
                />
                <Route
                  path="etudiants"
                  element={
                    <Suspense fallback={<PageLoader />}>
                      <Students />
                    </Suspense>
                  }
                />
                <Route
                  path="presences"
                  element={
                    <Suspense fallback={<PageLoader />}>
                      <Attendance />
                    </Suspense>
                  }
                />
                <Route
                  path="seances"
                  element={
                    <Suspense fallback={<PageLoader />}>
                      <Sessions />
                    </Suspense>
                  }
                />
                <Route
                  path="suivi"
                  element={
                    <Suspense fallback={<PageLoader />}>
                      <PedagogicalTracking />
                    </Suspense>
                  }
                />
                <Route
                  path="donnees"
                  element={
                    <Suspense fallback={<PageLoader />}>
                      <DataManagement />
                    </Suspense>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </ConfirmProvider>
      </ToastProvider>
    </DataProvider>
  )
}
