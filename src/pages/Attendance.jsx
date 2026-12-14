import { useMemo, useState } from 'react'
import {
  CalendarDays,
  CheckCheck,
  ClipboardCheck,
  Download,
  FolderOpen,
  Save,
  Trash2,
  Users,
} from 'lucide-react'
import Badge from '@/components/Badge'
import Button from '@/components/Button'
import { Card, CardHeader } from '@/components/Card'
import EmptyState from '@/components/EmptyState'
import PageHeader from '@/components/PageHeader'
import StatCard from '@/components/StatCard'
import { useConfirm } from '@/hooks/useConfirm'
import { useData } from '@/hooks/useData'
import { useToast } from '@/hooks/useToast'
import { ATTENDANCE_STATUSES } from '@/lib/constants'
import { cn, formatDate, initials, todayISO } from '@/lib/utils'
import { exportAttendanceCSV, exportGroupAttendanceCSV } from '@/services/exportService'

const ACTIVE_STATUS_CLASSES = {
  present: 'bg-emerald-600 text-white shadow-sm',
  absent: 'bg-red-600 text-white shadow-sm',
  late: 'bg-amber-500 text-white shadow-sm',
}

function buildStatuses(groupId, date, entry, groupStudents) {
  if (!groupId || !date) return {}
  const next = {}
  groupStudents.forEach((student) => {
    const record = entry?.records.find((item) => item.studentId === student.id)
    next[student.id] = record?.status ?? 'present'
  })
  return next
}

function StatusToggle({ value, onChange, studentName }) {
  return (
    <div
      role="group"
      aria-label={`Statut de ${studentName}`}
      className="inline-flex rounded-lg border border-line bg-white p-0.5"
    >
      {ATTENDANCE_STATUSES.map((status) => {
        const active = value === status.value
        return (
          <button
            key={status.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(status.value)}
            className={cn(
              'rounded-md px-2.5 py-1 text-xs font-medium transition',
              active ? ACTIVE_STATUS_CLASSES[status.value] : 'text-navy-400 hover:bg-navy-50',
            )}
          >
            {status.label}
          </button>
        )
      })}
    </div>
  )
}

export default function Attendance() {
  const { groups, students, attendance, groupNameById, saveAttendance, deleteAttendance } =
    useData()
  const toast = useToast()
  const confirm = useConfirm()

  const sortedGroups = useMemo(
    () => [...groups].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    [groups],
  )

  const [selectedGroupId, setSelectedGroupId] = useState('')
  const [date, setDate] = useState(todayISO())
  const [historyFilter, setHistoryFilter] = useState('')

  const studentsById = useMemo(
    () => new Map(students.map((student) => [student.id, student])),
    [students],
  )

  const groupStudents = useMemo(
    () => students.filter((student) => student.groupId === selectedGroupId),
    [students, selectedGroupId],
  )

  const existingEntry = useMemo(
    () =>
      attendance.find((entry) => entry.groupId === selectedGroupId && entry.date === date) ?? null,
    [attendance, selectedGroupId, date],
  )

  // Synchronise la feuille de saisie lorsque le groupe, la date ou les élèves changent.
  const statusSignature = [
    selectedGroupId,
    date,
    existingEntry?.updatedAt ?? '',
    groupStudents.map((student) => student.id).join(','),
  ].join('|')
  const [lastSignature, setLastSignature] = useState(statusSignature)
  const [statuses, setStatuses] = useState(() =>
    buildStatuses(selectedGroupId, date, existingEntry, groupStudents),
  )

  if (lastSignature !== statusSignature) {
    setLastSignature(statusSignature)
    setStatuses(buildStatuses(selectedGroupId, date, existingEntry, groupStudents))
  }

  const stats = useMemo(() => {
    const values = groupStudents.map((student) => statuses[student.id] ?? 'present')
    const present = values.filter((status) => status === 'present').length
    const late = values.filter((status) => status === 'late').length
    const absent = values.filter((status) => status === 'absent').length
    const total = values.length
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0
    return { present, late, absent, total, rate }
  }, [groupStudents, statuses])

  const history = useMemo(() => {
    return [...attendance]
      .filter((entry) => (historyFilter ? entry.groupId === historyFilter : true))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  }, [attendance, historyFilter])

  const canSave = Boolean(selectedGroupId && date && groupStudents.length > 0)

  const setAll = (status) => {
    const next = {}
    groupStudents.forEach((student) => {
      next[student.id] = status
    })
    setStatuses(next)
  }

  const handleSave = () => {
    if (!selectedGroupId) {
      toast.error('Sélectionnez d’abord un groupe.')
      return
    }
    if (!date) {
      toast.error('Sélectionnez une date de séance.')
      return
    }
    if (groupStudents.length === 0) {
      toast.error('Ce groupe ne contient aucun élève.')
      return
    }
    const records = groupStudents.map((student) => ({
      studentId: student.id,
      status: statuses[student.id] ?? 'present',
    }))
    const result = saveAttendance(selectedGroupId, date, records)
    toast.success(
      result.created
        ? 'Présences enregistrées avec succès.'
        : 'Présences mises à jour avec succès.',
    )
  }

  const buildRows = (entry) =>
    entry.records.map((record) => ({
      studentName: studentsById.get(record.studentId)?.fullName ?? 'Élève supprimé',
      status: record.status,
    }))

  const handleExportCurrent = () => {
    if (!selectedGroupId || groupStudents.length === 0) {
      toast.error('Aucune feuille de présence à exporter.')
      return
    }
    exportAttendanceCSV({
      groupName: groupNameById.get(selectedGroupId) ?? 'groupe',
      date,
      rows: groupStudents.map((student) => ({
        studentName: student.fullName,
        status: statuses[student.id] ?? 'present',
      })),
    })
    toast.success('Export CSV de la feuille en cours généré.')
  }

  const handleExportEntry = (entry) => {
    exportAttendanceCSV({
      groupName: groupNameById.get(entry.groupId) ?? 'groupe',
      date: entry.date,
      rows: buildRows(entry),
    })
    toast.success('Export CSV généré.')
  }

  const handleExportGroup = () => {
    if (!historyFilter) {
      toast.error('Sélectionnez d’abord un groupe à exporter.')
      return
    }
    const entries = attendance.filter((entry) => entry.groupId === historyFilter)
    if (entries.length === 0) {
      toast.error('Aucune feuille de présence à exporter pour ce groupe.')
      return
    }
    exportGroupAttendanceCSV({
      groupName: groupNameById.get(historyFilter) ?? 'groupe',
      entries,
      studentsById,
    })
    toast.success('Rapport de présences du groupe exporté (CSV).')
  }

  const handleLoadEntry = (entry) => {
    setSelectedGroupId(entry.groupId)
    setDate(entry.date)
    toast.info('Feuille de présence chargée pour modification.')
  }

  const handleDeleteEntry = async (entry) => {
    const groupName = groupNameById.get(entry.groupId) ?? 'Groupe supprimé'
    const accepted = await confirm({
      title: 'Supprimer la feuille de présence',
      message: `Les présences du ${formatDate(entry.date)} pour « ${groupName} » seront définitivement supprimées.`,
      confirmLabel: 'Supprimer',
    })
    if (!accepted) return
    deleteAttendance(entry.id)
    toast.success('Feuille de présence supprimée.')
  }

  const entryStats = (entry) => {
    const present = entry.records.filter((record) => record.status === 'present').length
    const late = entry.records.filter((record) => record.status === 'late').length
    const absent = entry.records.filter((record) => record.status === 'absent').length
    const total = entry.records.length
    const rate = total > 0 ? Math.round(((present + late) / total) * 100) : 0
    return { present, late, absent, total, rate }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Présences"
        description="Enregistrez et consultez l’assiduité des élèves par groupe et par séance."
      />

      <Card>
        <CardHeader
          title="Feuille de présence"
          description="Sélectionnez un groupe et une date, puis renseignez le statut de chaque élève."
        />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-700">Groupe</span>
            <select
              value={selectedGroupId}
              onChange={(event) => setSelectedGroupId(event.target.value)}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-navy-800 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:outline-none"
            >
              <option value="">Sélectionner un groupe</option>
              {sortedGroups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="block text-sm font-medium text-navy-700">Date de la séance</span>
            <input
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-navy-800 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:outline-none"
            />
          </label>
        </div>
      </Card>

      {groups.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="Aucun groupe disponible"
          description="Créez d’abord un groupe et ajoutez-y des élèves pour pouvoir saisir les présences."
        />
      ) : !selectedGroupId ? (
        <EmptyState
          icon={ClipboardCheck}
          title="Sélectionnez un groupe"
          description="Choisissez un groupe et une date pour afficher la liste des élèves à pointer."
        />
      ) : groupStudents.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Ce groupe ne contient aucun élève"
          description="Ajoutez des élèves à ce groupe depuis la page « Étudiants » avant de saisir les présences."
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard icon={Users} label="Élèves du groupe" value={stats.total} tone="navy" />
            <StatCard
              icon={ClipboardCheck}
              label="Présents"
              value={stats.present}
              tone="emerald"
            />
            <StatCard
              icon={CalendarDays}
              label="Absents / retards"
              value={stats.absent + stats.late}
              hint={`${stats.absent} absent(s), ${stats.late} retard(s)`}
              tone="amber"
            />
            <StatCard
              icon={CheckCheck}
              label="Taux de présence"
              value={`${stats.rate} %`}
              hint="Présents et retards inclus"
              tone="accent"
            />
          </div>

          <Card className="overflow-hidden">
            <CardHeader
              title={`${groupNameById.get(selectedGroupId) ?? 'Groupe'} — ${formatDate(date)}`}
              description={
                existingEntry
                  ? 'Une feuille de présence existe déjà pour cette date. Vous pouvez la modifier.'
                  : 'Aucune présence enregistrée pour cette date.'
              }
              actions={
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={CheckCheck}
                    onClick={() => setAll('present')}
                  >
                    Tout présent
                  </Button>
                  <Button variant="secondary" size="sm" icon={Download} onClick={handleExportCurrent}>
                    Exporter CSV
                  </Button>
                  <Button size="sm" icon={Save} onClick={handleSave} disabled={!canSave}>
                    {existingEntry ? 'Mettre à jour' : 'Enregistrer'}
                  </Button>
                </>
              }
            />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line bg-navy-50/60 text-left text-xs font-semibold tracking-wide text-navy-400 uppercase">
                    <th className="px-5 py-3">Élève</th>
                    <th className="px-5 py-3">Statut de présence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {groupStudents.map((student) => (
                    <tr key={student.id} className="transition hover:bg-navy-50/40">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-50 text-xs font-semibold text-navy-600">
                            {initials(student.fullName)}
                          </span>
                          <span className="font-medium text-navy-800">{student.fullName}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <StatusToggle
                          value={statuses[student.id] ?? 'present'}
                          studentName={student.fullName}
                          onChange={(status) =>
                            setStatuses((prev) => ({ ...prev, [student.id]: status }))
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      <Card>
        <CardHeader
          title="Historique des présences"
          description="Toutes les feuilles enregistrées, de la plus récente à la plus ancienne."
          actions={
            <>
              <select
                value={historyFilter}
                onChange={(event) => setHistoryFilter(event.target.value)}
                className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-navy-700 focus:border-accent-500 focus:ring-2 focus:ring-accent-500/20 focus:outline-none"
                aria-label="Filtrer l’historique par groupe"
              >
                <option value="">Tous les groupes</option>
                {sortedGroups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
              <Button
                variant="secondary"
                size="sm"
                icon={Download}
                onClick={handleExportGroup}
                disabled={!historyFilter}
              >
                Exporter le groupe
              </Button>
            </>
          }
        />

        {history.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={CalendarDays}
              title="Aucune présence enregistrée"
              description="Les feuilles de présence que vous enregistrez apparaîtront ici."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-sm">
              <thead>
                <tr className="border-b border-line bg-navy-50/60 text-left text-xs font-semibold tracking-wide text-navy-400 uppercase">
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Groupe</th>
                  <th className="px-5 py-3">Présents</th>
                  <th className="px-5 py-3">Absents</th>
                  <th className="px-5 py-3">Retards</th>
                  <th className="px-5 py-3">Taux</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {history.map((entry) => {
                  const { present, absent, late, rate } = entryStats(entry)
                  const groupName = groupNameById.get(entry.groupId)
                  return (
                    <tr key={entry.id} className="transition hover:bg-navy-50/40">
                      <td className="px-5 py-3 font-medium text-navy-800">
                        {formatDate(entry.date)}
                      </td>
                      <td className="px-5 py-3">
                        {groupName ? (
                          <Badge className="border-accent-200 bg-accent-50 text-accent-700">
                            {groupName}
                          </Badge>
                        ) : (
                          <span className="text-navy-300">Groupe supprimé</span>
                        )}
                      </td>
                      <td className="px-5 py-3 text-emerald-700">{present}</td>
                      <td className="px-5 py-3 text-red-600">{absent}</td>
                      <td className="px-5 py-3 text-amber-600">{late}</td>
                      <td className="px-5 py-3 font-medium text-navy-700">{rate} %</td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleLoadEntry(entry)}
                          >
                            Modifier
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={Download}
                            onClick={() => handleExportEntry(entry)}
                            aria-label={`Exporter les présences du ${formatDate(entry.date)}`}
                          >
                            CSV
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={Trash2}
                            onClick={() => handleDeleteEntry(entry)}
                            className="text-red-600 hover:bg-red-50"
                            aria-label={`Supprimer les présences du ${formatDate(entry.date)}`}
                          >
                            Supprimer
                          </Button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
