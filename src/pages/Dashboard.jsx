import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ClipboardCheck,
  DatabaseBackup,
  GraduationCap,
  Plus,
  Sparkles,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import Badge from '@/components/Badge'
import { Card, CardHeader } from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import StatCard from '@/components/StatCard'
import { useData } from '@/hooks/useData'
import { initials } from '@/lib/utils'

const QUICK_ACTIONS = [
  { to: '/groupes', label: 'Créer un groupe', icon: Users, tone: 'bg-accent-50 text-accent-700' },
  {
    to: '/etudiants',
    label: 'Ajouter un élève',
    icon: UserPlus,
    tone: 'bg-emerald-50 text-emerald-700',
  },
  {
    to: '/presences',
    label: 'Saisir les présences',
    icon: ClipboardCheck,
    tone: 'bg-amber-50 text-amber-700',
  },
  {
    to: '/donnees',
    label: 'Sauvegarder les données',
    icon: DatabaseBackup,
    tone: 'bg-navy-50 text-navy-700',
  },
]

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bonjour'
  if (hour < 18) return 'Bon après-midi'
  return 'Bonsoir'
}

export default function Dashboard() {
  const { groups, students, attendance, studentCountByGroup } = useData()

  const recentGroups = useMemo(
    () => [...groups].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 5),
    [groups],
  )

  const globalRate = useMemo(() => {
    let present = 0
    let total = 0
    attendance.forEach((entry) => {
      entry.records.forEach((record) => {
        total += 1
        if (record.status === 'present' || record.status === 'late') present += 1
      })
    })
    return total > 0 ? Math.round((present / total) * 100) : 0
  }, [attendance])

  const isEmpty = groups.length === 0 && students.length === 0

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-0">
        <div className="brand-gradient relative px-6 py-8 sm:px-9 sm:py-10">
          <div
            className="pointer-events-none absolute -top-20 -right-10 h-60 w-60 rounded-full bg-accent-400/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-white/10 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white ring-1 ring-white/20 backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-accent-200" aria-hidden="true" />
              Espace Enseignante — Dar Chabab
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {greeting()}, Enseignante
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-navy-100/90">
              Voici un aperçu de votre activité pédagogique. Toutes les statistiques proviennent
              des données enregistrées sur cet appareil.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Link
                to="/presences"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-navy-800 shadow-glow transition hover:bg-navy-50 active:scale-[0.98]"
              >
                <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                Saisir les présences
              </Link>
              <Link
                to="/groupes"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 px-4 text-sm font-medium text-white transition hover:bg-white/10 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Nouveau groupe
              </Link>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="Groupes" value={groups.length} tone="navy" />
        <StatCard icon={GraduationCap} label="Élèves" value={students.length} tone="accent" />
        <StatCard
          icon={ClipboardCheck}
          label="Séances enregistrées"
          value={attendance.length}
          tone="emerald"
        />
        <StatCard
          icon={TrendingUp}
          label="Taux de présence global"
          value={`${globalRate} %`}
          hint="Présences et retards inclus"
          tone="amber"
        />
      </div>

      {isEmpty ? (
        <Card className="p-5">
          <EmptyState
            icon={GraduationCap}
            title="Bienvenue dans votre espace de travail"
            description="Commencez par créer un groupe, puis ajoutez vos élèves. Vous pourrez ensuite suivre les présences et gérer vos données."
            action={
              <Link
                to="/groupes"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-accent-600 px-4 text-sm font-medium text-white shadow-glow transition hover:bg-accent-700 active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Créer mon premier groupe
              </Link>
            }
          />
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardHeader
            icon={Users}
            title="Groupes récents"
            description="Les derniers groupes créés."
            actions={
              <Link
                to="/groupes"
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-700 transition hover:text-accent-800"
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
                  <li
                    key={group.id}
                    className="flex items-center justify-between gap-3 px-5 py-3.5 transition hover:bg-navy-50/50"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="brand-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-white">
                        {initials(group.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-navy-800">{group.name}</p>
                        <p className="truncate text-xs text-navy-400">
                          {group.level || 'Niveau non précisé'}
                          {group.schedule ? ` · ${group.schedule}` : ''}
                        </p>
                      </div>
                    </div>
                    <Badge className="border-accent-200 bg-accent-50 text-accent-700">
                      {count} élève{count > 1 ? 's' : ''}
                    </Badge>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader
            icon={Sparkles}
            title="Actions rapides"
            description="Accédez aux tâches courantes."
          />
          <div className="grid gap-3 p-5">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon
              return (
                <Link
                  key={action.to}
                  to={action.to}
                  className="group flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm font-medium text-navy-700 transition-all hover:-translate-y-0.5 hover:border-accent-300 hover:shadow-card"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${action.tone}`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="flex-1">{action.label}</span>
                  <ArrowRight
                    className="h-4 w-4 text-navy-300 transition group-hover:translate-x-0.5 group-hover:text-accent-600"
                    aria-hidden="true"
                  />
                </Link>
              )
            })}
          </div>
        </Card>
      </div>

      <Card className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-navy-800">Pensez à sauvegarder vos données</p>
          <p className="mt-0.5 text-sm text-navy-400">
            Vos données sont stockées dans ce navigateur. Exportez régulièrement une sauvegarde.
          </p>
        </div>
        <Link
          to="/donnees"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-medium text-navy-700 shadow-card transition hover:border-navy-200 hover:bg-navy-50 active:scale-[0.98]"
        >
          <DatabaseBackup className="h-4 w-4" aria-hidden="true" />
          Gérer les sauvegardes
        </Link>
      </Card>
    </div>
  )
}
