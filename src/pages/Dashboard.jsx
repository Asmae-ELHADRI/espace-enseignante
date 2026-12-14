import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarPlus,
  CalendarDays,
  ClipboardCheck,
  DatabaseBackup,
  GraduationCap,
  NotebookPen,
  Plus,
  UserPlus,
  Users,
} from 'lucide-react'
import { Card, CardHeader } from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import StatCard from '@/components/StatCard'
import { useData } from '@/hooks/useData'
import { formatDate } from '@/lib/utils'

const QUICK_ACTIONS = [
  { to: '/groupes', label: 'Créer un groupe', icon: Users },
  { to: '/etudiants', label: 'Ajouter un élève', icon: UserPlus },
  { to: '/presences', label: 'Saisir les présences', icon: ClipboardCheck },
  { to: '/seances', label: 'Nouvelle séance', icon: CalendarPlus },
  { to: '/suivi', label: 'Nouvelle note', icon: NotebookPen },
  { to: '/donnees', label: 'Sauvegarder les données', icon: DatabaseBackup },
]

export default function Dashboard() {
  const { groups, students, sessions, notes, studentCountByGroup, groupNameById } = useData()

  const recentGroups = useMemo(
    () =>
      [...groups]
        .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
        .slice(0, 4),
    [groups],
  )

  const recentSessions = useMemo(
    () =>
      [...sessions]
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
        .slice(0, 4),
    [sessions],
  )

  const isEmpty =
    groups.length === 0 &&
    students.length === 0 &&
    sessions.length === 0 &&
    notes.length === 0

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden">
        <div className="bg-navy-700 px-6 py-7 sm:px-8">
          <p className="text-xs font-semibold tracking-wider text-navy-200 uppercase">
            Espace Enseignante — Dar Chabab
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Bonjour, Enseignante
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-navy-200">
            Voici un aperçu de votre activité pédagogique. Toutes les statistiques affichées
            proviennent des données enregistrées sur cet appareil.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              to="/presences"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-white px-4 text-sm font-medium text-navy-800 transition hover:bg-navy-50"
            >
              <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
              Saisir les présences
            </Link>
            <Link
              to="/groupes"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-white/30 px-4 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Nouveau groupe
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Groupes" value={groups.length} tone="navy" />
        <StatCard
          icon={GraduationCap}
          label="Élèves"
          value={students.length}
          tone="accent"
        />
        <StatCard
          icon={CalendarDays}
          label="Séances enregistrées"
          value={sessions.length}
          tone="emerald"
        />
        <StatCard
          icon={NotebookPen}
          label="Notes pédagogiques"
          value={notes.length}
          tone="amber"
        />
      </div>

      {isEmpty ? (
        <Card>
          <div className="p-5">
            <EmptyState
              icon={GraduationCap}
              title="Bienvenue dans votre espace de travail"
              description="Commencez par créer un groupe, puis ajoutez vos élèves. Vous pourrez ensuite suivre les présences, les séances et la progression pédagogique."
              action={
                <Link
                  to="/groupes"
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent-600 px-4 text-sm font-medium text-white transition hover:bg-accent-700"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Créer mon premier groupe
                </Link>
              }
            />
          </div>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Groupes récents"
            description="Les derniers groupes créés."
            actions={
              <Link
                to="/groupes"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-700 hover:text-accent-800"
              >
                Tout voir
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          {recentGroups.length === 0 ? (
            <div className="p-5">
              <p className="text-sm text-navy-400">Aucun groupe pour le moment.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {recentGroups.map((group) => {
                const count = studentCountByGroup.get(group.id) ?? 0
                return (
                  <li key={group.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-navy-800">{group.name}</p>
                      <p className="truncate text-xs text-navy-400">
                        {group.level || 'Niveau non précisé'}
                        {group.schedule ? ` · ${group.schedule}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-accent-200 bg-accent-50 px-2.5 py-0.5 text-xs font-medium text-accent-700">
                      {count} élève{count > 1 ? 's' : ''}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card>
          <CardHeader
            title="Dernières séances"
            description="Les séances les plus récentes."
            actions={
              <Link
                to="/seances"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-700 hover:text-accent-800"
              >
                Tout voir
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          />
          {recentSessions.length === 0 ? (
            <div className="p-5">
              <p className="text-sm text-navy-400">Aucune séance enregistrée pour le moment.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {recentSessions.map((session) => (
                <li key={session.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-navy-800">{session.title}</p>
                    <p className="truncate text-xs text-navy-400">
                      {groupNameById.get(session.groupId) ?? 'Groupe supprimé'}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-navy-400">
                    {formatDate(session.date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Actions rapides"
          description="Accédez directement aux tâches les plus courantes."
        />
        <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3.5 text-sm font-medium text-navy-700 transition hover:border-accent-300 hover:bg-accent-50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-600 transition group-hover:bg-white group-hover:text-accent-700">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="flex-1">{action.label}</span>
                <ArrowRight
                  className="h-4 w-4 text-navy-300 transition group-hover:text-accent-600"
                  aria-hidden="true"
                />
              </Link>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
